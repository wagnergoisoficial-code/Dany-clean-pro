import { Handler } from '@netlify/functions';
import admin from 'firebase-admin';
import { enrichLeadWithShadowAI } from './shared/shadowEngine';
import { sendLeadEmail } from './shared/leadEmail';

// Initialize Firebase Admin outside the handler for reuse
const initializeAdmin = () => {
  if (admin.apps.length) return true;

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY || "";

    console.log('--- chat-lead: initializing admin ---');
    console.log('has FIREBASE_PROJECT_ID:', !!projectId);
    console.log('has FIREBASE_CLIENT_EMAIL:', !!clientEmail);
    console.log('has FIREBASE_PRIVATE_KEY:', !!rawPrivateKey);

    if (!projectId || !clientEmail || !rawPrivateKey) {
      console.warn('Firebase Admin credentials missing from environment');
      return false;
    }

    // Normalize private key: handle escaped newlines, wrapping quotes, spaces, and trailing commas
    const privateKey = rawPrivateKey
      .trim()
      .replace(/^["']|["']$/g, "")
      .replace(/,$/, "")
      .replace(/\\n/g, "\n");

    console.log('private key starts with BEGIN PRIVATE KEY:', privateKey.includes('BEGIN PRIVATE KEY'));
    console.log('private key ends with END PRIVATE KEY:', privateKey.includes('END PRIVATE KEY'));
    console.log('Private Key length after normalization:', privateKey.length);

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    console.log('Firebase Admin initialized successfully: true');
    return true;
  } catch (error) {
    console.error('Error initializing Firebase Admin:', error);
    return false;
  }
};

export const handler: Handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  console.log('--- chat-lead: invoked ---');

  try {
    const isInitialized = initializeAdmin();
    if (!isInitialized) {
      throw new Error('Firebase Admin failed to initialize or credentials missing');
    }

    const body = JSON.parse(event.body || '{}');
    // Keep every field a short plain string, so nothing oversized reaches the CRM.
    const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
    const chatSessionId = clip(body.chatSessionId, 100);
    const name = clip(body.name, 100);
    const phone = clip(body.phone, 40);
    const city = clip(body.city, 100);
    const serviceInterest = clip(body.serviceInterest, 200);
    const bedrooms = clip(body.bedrooms, 20);
    const bathrooms = clip(body.bathrooms, 20);
    const frequency = clip(body.frequency, 100);
    const schedule = clip(body.schedule, 200);
    const initialMessage = clip(body.initialMessage, 500);
    const transcript = clip(body.transcript, 1500);
    console.log('Payload received:', { chatSessionId, hasName: !!name, hasPhone: !!phone });

    // Server-side validation
    if (!chatSessionId || !name || !phone) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Missing required fields: chatSessionId, name, and phone' }),
      };
    }

    // Phone normalization and validation
    const normalizedPhone = phone.replace(/\D/g, '');
    if (normalizedPhone.length < 10) {
      console.log('Validation failed: phone too short');
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Invalid phone number. Must have at least 10 digits.' }),
      };
    }

    // What the customer told Jennifer, in one readable note for the CRM and the e-mail.
    const notes = [
      frequency ? `Frequency: ${frequency}` : '',
      schedule ? `Preferred time: ${schedule}` : '',
      initialMessage,
      transcript ? `Chat:\n${transcript}` : '',
    ].filter(Boolean).join('\n');

    const db = admin.firestore();
    const leadsRef = db.collection('leads');

    // One lead per chat: later messages fill in the same lead instead of making a new one.
    const sameChat = await leadsRef.where('chatSessionId', '==', chatSessionId).limit(1).get();
    if (!sameChat.empty) {
      const doc = sameChat.docs[0];
      const update: Record<string, any> = {
        name,
        phone,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      if (city) update.city = city;
      if (serviceInterest) update.service_type = serviceInterest;
      if (bedrooms) update.bedrooms = bedrooms;
      if (bathrooms) update.bathrooms = bathrooms;
      if (frequency) update.frequency = frequency;
      if (schedule) update.preferred_time = schedule;
      if (notes) update.message = notes;
      await doc.ref.update(update);
      console.log('Chat lead updated, ID:', doc.id);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, leadId: doc.id, duplicate: true, updated: true }),
      };
    }

    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    console.log('Starting duplicate check...');
    // Duplicate prevention: Use a simpler query to avoid requiring composite indexes
    const duplicateQuery = await leadsRef
      .where('phone', '==', phone)
      .where('status', '==', 'new')
      .limit(5)
      .get();

    console.log('Duplicate check query finished, results count:', duplicateQuery.docs.length);

    const isDuplicate = duplicateQuery.docs.some(doc => {
      const data = doc.data();
      const created = data.createdAt?.toDate() || new Date(0);
      return data.source === 'AI Chat (Jennifer)' && created >= oneDayAgo;
    });

    if (isDuplicate) {
      const doc = duplicateQuery.docs.find(d => d.data().source === 'AI Chat (Jennifer)');
      console.log('Duplicate AI lead detected for this phone');
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ 
          success: true, 
          leadId: doc?.id, 
          duplicate: true 
        }),
      };
    }

    console.log('No duplicate found, creating new lead...');

    // Shadow Mode background analysis silently
    let shadowData: any = {};
    try {
      const payloadForEnrichment = {
        name,
        phone,
        city: city || "",
        service_type: serviceInterest || "AI Chat Lead",
        message: notes
      };
      const analysis = await enrichLeadWithShadowAI(payloadForEnrichment);
      if (analysis) {
        shadowData = {
          lead_score: analysis.lead_score,
          intent_category: analysis.intent_category,
          revenue_estimate: analysis.revenue_estimate,
          ai_summary: analysis.ai_summary
        };
        console.log("[SHADOW MODE CHAT-LEAD SUCCESS] Enrichment retrieved silently");
      }
    } catch (enrichErr) {
      console.error("[SHADOW MODE CHAT-LEAD EXCEPTION] Failed to enrich lead silently:", enrichErr);
    }

    // Create the lead
    const newLead = {
      name,
      phone,
      city: city || '',
      service_type: serviceInterest || 'AI Chat Lead',
      bedrooms: bedrooms || '',
      bathrooms: bathrooms || '',
      frequency: frequency || '',
      preferred_time: schedule || '',
      message: notes,
      chatSessionId,
      source: 'AI Chat (Jennifer)',
      status: 'new',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      ...shadowData
    };

    const docRef = await leadsRef.add(newLead);
    console.log('Lead created in Firestore, ID:', docRef.id);

    // Tell Dany right away, the same way the site form does. A mail problem never loses the lead.
    try {
      const mail = await sendLeadEmail({
        name,
        phone,
        city,
        service_type: serviceInterest || 'Website chat',
        bedrooms,
        bathrooms,
        preferred_time: schedule,
        message: notes,
        source: 'AI Chat (Jennifer)',
        leadId: docRef.id,
      });
      console.log('Chat lead e-mail sent:', !!(mail as any)?.sent);
    } catch (mailErr: any) {
      console.error('Chat lead e-mail failed:', mailErr?.message || mailErr);
    }

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        leadId: docRef.id,
        duplicate: false
      }),
    };

  } catch (error) {
    console.error('Error in chat-lead function:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
};
