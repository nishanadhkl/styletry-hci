import { Link } from 'react-router-dom';

export function Privacy() {
  return (
    <article className="reading">
      <h1>Privacy Center</h1>
      <p>Choose Quick Preview to try a garment on a mannequin without sharing a photo or starting a camera.</p>
      <h2>What happens in the preview?</h2>
      <p>After you choose a file or allow video, MediaPipe estimates body landmarks in your browser. Canvas combines the garment and image. StyleTry does not send frames, photos or landmarks to its API or save them in browser storage.</p>
      <p>Remove Photo or Stop Camera ends that preview. Changing modes and leaving the page also release the media. A downloaded preview stays on your device until you delete it.</p>
      <h2>What leaves the browser?</h2>
      <p>This site serves the pose software, fonts and example clothing images. If an admin adds a remote product image, your browser contacts that host and shares network information such as your IP address.</p>
      <p>The shop sends account details, searches, cart changes and orders to the API. PostgreSQL stores accounts, carts and orders including delivery addresses. Signing out clears the current login on this browser. It does not delete your account or orders.</p>
      <p>Login details including a token persist in local storage. Pending order details may remain in session storage. Sign out and close the tab on shared devices. Checkout sends transaction details to eSewa. Configured email services may receive order notifications.</p>
      <h2>How are suggestions chosen?</h2>
      <p>Catalog labels and the selected garment guide the shortlist. The mannequin selection can affect it too. Points come from product details and a color list. Your photo and pose do not affect the score.</p>
      <Link to="/research">Read the research proposal</Link>
    </article>
  );
}

export function Research() {
  return (
    <article className="reading">
      <h1>Research proposal</h1>
      <p>Trying on clothing online can require a decision about personal images before a shopper knows what a preview can show. This prototype explores how people make that choice.</p>
      <h2>Questions</h2>
      <ul>
        <li>Can shoppers explain where images are processed and which services receive requests?</li>
        <li>Can they find the mannequin, remove a photo and stop the camera using only a keyboard?</li>
        <li>How does explaining the rule-based score affect trust in suggestions and expectations about sizing?</li>
      </ul>
      <h2>Proposed study</h2>
      <p>After appropriate review and informed consent, invite volunteers to compare two notice designs in counterbalanced order. Use sample images and simulated video. Allow participants to skip tasks or withdraw.</p>
      <p>Ask participants to describe the data flow, complete preview tasks and explain a recommendation. Compare correct answers, completion and errors with self-reported control, trust and usability. Avoid recording images or video.</p>
      <p>This is a proposal. No participant data is collected automatically for this study.</p>
      <Link to="/privacy">Privacy Center</Link>
    </article>
  );
}
