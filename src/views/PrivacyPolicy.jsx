import '../styles/components/other/privacypolicy.css';
import { Link } from 'react-router-dom';
import BrandName from '../components/BrandName';
import PageHead from '../components/PageHead';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const PrivacyPolicy = () => {
  useDocumentMeta(staticPageMeta('/privacy-policy'));
  return (
    <>
      <PageHead title="Data Usage and Privacy Policy" />
      <div className="wrap section--tight privacy-policy">
        <p>
          At <strong><BrandName /></strong>, we are committed to protecting your personal data and ensuring your privacy.
          We strictly adhere to the guidelines set forth by the General Data Protection Regulation (GDPR) to safeguard your information and respect your rights.
        </p>

        <h2>What we store about you</h2>
        <p>You can read the whole site without an account. We store personal data only when you use it like this:</p>
        <ul>
          <li>
            <strong>You create an account:</strong> your username, email address and password. The password is stored scrambled (hashed), so
            nobody can read it. Each login is kept with its time and IP address.
          </li>
          <li>
            <strong>You write a review:</strong> the text, your scores and the date. Everyone can see them next to your username.
          </li>
          <li>
            <strong>You visit the site:</strong> our servers see your IP address. We use it to stop attacks and too many login attempts.
          </li>
          <li>
            <strong>Something breaks:</strong> a technical error report says what failed, on which page and in which browser version. It contains
            no name, email or IP address.
          </li>
        </ul>

        <h2>Cookies and storage in your browser</h2>
        <p>
          We set no cookies and use no analytics or advertising. Your browser itself keeps a few things the site needs: your login, your
          choice of light or dark, that you closed the notice about storage, and a review you were writing if your login ran out. That
          review is gone when you close the tab.
        </p>

        <h2>Services that handle your data for us</h2>
        <p>
          <BrandName /> started as a student project at the Technical University of Denmark (DTU). It does not run on DTU's servers.
          These companies run it for us and handle personal data on our behalf:
        </p>
        <ul>
          <li><strong>Supabase:</strong> the database and the login. Holds your account, logins and reviews, in the EU.</li>
          <li><strong>Render:</strong> our server, in Frankfurt, Germany. Everything you send to the site passes through it, with your IP address.</li>
          <li><strong>Vercel:</strong> delivers the website to your browser and passes on what you send. Sees your IP address.</li>
          <li>
            <strong>Anthropic:</strong> its AI model Claude checks new reviews and writes the short review summaries. It gets the review text,
            the score and the name of the bakery or product, never your username or email address. Anthropic normally deletes this within 30 days.
          </li>
          <li><strong>Sentry:</strong> receives the error reports and stores them in the EU for 30 days.</li>
          <li><strong>Simply.com:</strong> sends our account emails, such as the one that confirms your address, and receives the emails you write to us.</li>
          <li><strong>GitHub:</strong> keeps our daily backups of the database for 90 days. They are encrypted before they get there.</li>
        </ul>
        <p>
          All of them except Simply.com are American companies, so some data may be handled in the USA. We never sell your data, and we give it
          to nobody else unless the law requires it.
        </p>

        <h2>How AI is used on reviews</h2>
        <p>
          A simple filter holds back a review that contains, for example, a web address. After that, Claude can hide a review that looks like
          spam, harassment or private information about someone. A person on our team then decides whether it is shown. If you think your review was hidden by mistake, write to <a href="mailto:privacy@crumbcompass.dk">privacy@crumbcompass.dk</a>.
        </p>

        {/* Entity and Data Responsibility */}
        <h2>Data Controller</h2>
        <p>
          <strong><BrandName /></strong> is not a juridical entity.
          Our designated data responsible person is <strong>Rachid Moutiq</strong>, who can be contacted regarding data matters at <a href="mailto:privacy@crumbcompass.dk">privacy@crumbcompass.dk</a>.
        </p>

        {/* Breach Notification */}
        <h2>Data Breach Notification</h2>
        <p>
          In the event of any personal data breach, we will investigate, address the issue promptly, and notify affected users within 72 hours.
          Users are responsible for keeping their email addresses up to date to receive such notifications.
        </p>

        <h2>Our Commitment to GDPR</h2>
        <p>
          We adhere to the principles of GDPR, which include:
        </p>
        <ul>
          <li>
            <strong>Lawfulness, Fairness, and Transparency:</strong> We process your data lawfully and transparently, ensuring you are informed about how your data is used.
          </li>
          <li>
            <strong>Purpose Limitation:</strong> Your data is collected and used only for the purposes described on this page.
          </li>
          <li>
            <strong>Data Minimization:</strong> We only collect the data that is necessary for the intended purposes.
          </li>
          <li>
            <strong>Accuracy:</strong> We ensure that your data is accurate and up-to-date.
          </li>
          <li>
            <strong>Storage Limitation:</strong> Your data is stored only for as long as necessary to fulfill the purposes for which it was collected.
          </li>
          <li>
            <strong>Integrity and Confidentiality:</strong> We implement robust security measures to protect your data from unauthorized access, breaches, and leaks.
          </li>
          <li>
            <strong>Accountability:</strong> We are accountable for ensuring that your data is processed in compliance with GDPR requirements.
          </li>
        </ul>

        <h2>Your Rights Under GDPR</h2>
        <p>
          As a data subject, you have the following rights:
        </p>
        <ul>
          <li>
            <strong>Access:</strong> You can request access to the personal data we hold about you. <Link to="/profile">Your profile page</Link> has
            a button that downloads your profile and all your reviews as a file.
          </li>
          <li>
            <strong>Rectification:</strong> You can request that we correct any inaccurate personal data.
          </li>
          <li>
            <strong>Erasure:</strong> You can delete your account on <Link to="/profile">your profile page</Link>. Your login, your profile and all your
            reviews are then deleted. Backups that still hold them are deleted after 90 days at the latest.
          </li>
          <li>
            <strong>Restriction:</strong> You can request that we restrict the processing of your personal data.
          </li>
          <li>
            <strong>Portability:</strong> You can request a copy of your personal data in a format that allows you to transfer it to another service.
          </li>
          <li>
            <strong>Objection:</strong> You can object to the processing of your personal data under certain conditions.
          </li>
          <li>
            <strong>Withdrawal of Consent:</strong> You can withdraw your consent to the processing of your personal data at any time.
          </li>
          <li>
            <strong>Complaint:</strong> You can complain to the Danish Data Protection Agency (Datatilsynet) at{' '}
            <a href="https://www.datatilsynet.dk">datatilsynet.dk</a>.
          </li>
        </ul>

        <h2>Contact Us</h2>
        <p>
          If you have any questions or concerns about our data usage policies or wish to exercise your rights under GDPR, please contact us at:
        </p>
        <p>
          <strong>Email:</strong> <a href="mailto:privacy@crumbcompass.dk">privacy@crumbcompass.dk</a>
        </p>
        <p>
          We are committed to addressing your concerns promptly and ensuring your data is handled responsibly.
        </p>
      </div>
    </>
  );
};

export default PrivacyPolicy;
