import PageHead from '../components/PageHead';
import { staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';

const UNSPLASH = { licence: 'Unsplash License', licenceUrl: 'https://unsplash.com/license', at: 'https://unsplash.com/photos/' };
const PHOTOS = [
  { what: 'Cardamom bun', by: 'Chris Curry', url: `${UNSPLASH.at}M5XHo05kO78`, cut: true },
  { what: 'Kanelsnegl', by: 'Tasha Kostyuk', url: `${UNSPLASH.at}oGUN-XyymPU`, cut: true },
  { what: 'Croissant', by: 'Jocelyn Morales', url: `${UNSPLASH.at}qqIj5pV48-s`, cut: true },
  { what: 'Sourdough', by: 'Jens Meyers', url: `${UNSPLASH.at}WJMZ8V_AzOk`, cut: true },
  { what: 'Rye bread', by: 'Diego Arenas de Rodrigo', url: `${UNSPLASH.at}acIFPzsqR3k`, cut: true },
  { what: 'Spandauer', by: 'goodiesfirst', url: 'https://www.flickr.com/photos/49215102@N00/9035397917', cut: true, licence: 'CC BY 2.0', licenceUrl: 'https://creativecommons.org/licenses/by/2.0/' },
  { what: 'Pastries and coffee by the window', by: 'Ezgi Deliklitas', url: `${UNSPLASH.at}JlkyB9VH-hU` },
  { what: 'Cardamom knots', by: 'Oliver Plattner', url: `${UNSPLASH.at}Iih409Y8RjY` },
  { what: 'Bakery counter', by: 'Annie Spratt', url: `${UNSPLASH.at}sz6BMy4r4hc` },
  { what: 'Tray of buns', by: 'Kamilla Isalieva', url: `${UNSPLASH.at}3IZq0613Llw` },
  { what: 'Pink shop front', by: 'Sabrina Mazzeo', url: `${UNSPLASH.at}KQZ2SV3J4ZQ` },
];

const PhotoCredits = () => {
  useDocumentMeta(staticPageMeta('/photo-credits'));
  return (
    <>
      <PageHead title="Photo credits">
        <p>The pastry pictures show the kind of pastry, not one from a particular bakery.</p>
      </PageHead>
      <div className="wrap section">
        <ul className="row-list">
          {PHOTOS.map(({ what, by, url, cut, licence = UNSPLASH.licence, licenceUrl = UNSPLASH.licenceUrl }) => (
            <li key={what} className="credit">
              <h2>{what}</h2>
              <p>
                <a href={url} target="_blank" rel="noopener noreferrer">Photo by {by}</a>,{' '}
                <a href={licenceUrl} target="_blank" rel="noopener noreferrer">{licence}</a>
                {cut && '. Background removed'}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default PhotoCredits;
