import { Link } from 'react-router-dom';
import PageHead from '../components/PageHead';
import { SITE_NAME, staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';

const META = {
  ...staticPageMeta('/bakery-rankings', null),
  title: `Page not found | ${SITE_NAME}`,
  description: `This page is not on ${SITE_NAME}.`,
  noindex: true,
};

const NotFound = () => {
  useDocumentMeta(META);
  return (
    <PageHead title="This page doesn't exist" plate={{ rim: 'Copenhagen' }}>
      <p>The link may be old, or there is a typo in the address.</p>
      <div className="form-actions"><Link className="btn" to="/">Go to the front page</Link></div>
    </PageHead>
  );
};

export default NotFound;
