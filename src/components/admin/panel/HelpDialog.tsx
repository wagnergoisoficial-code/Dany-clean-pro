import { Dialog } from './Dialog';

/** Central de ajuda — o painel agora só cuida do site. */
export default function HelpDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose}
      title="Your panel, without the fuss" subtitle="This panel only changes what customers see on the site."
      labelledBy="adm-help-title"
      footer={<button type="button" className="button button-primary" onClick={onClose}>Got it</button>}>
      <div className="help-list">
        <div>
          <h3>Logo and photos</h3>
          <p>Change the logo, the home page photo, and the picture beside your story. They save on their own and go live straight away.</p>
        </div>
        <div>
          <h3>Gallery and reviews</h3>
          <p>Add or remove before-and-after photos, and choose which customer reviews appear on the site.</p>
        </div>
        <div>
          <h3>Leads and customers</h3>
          <p>New leads from the site still arrive by e-mail and in the quote calculator, which is where you answer and book them.</p>
        </div>
      </div>
    </Dialog>
  );
}
