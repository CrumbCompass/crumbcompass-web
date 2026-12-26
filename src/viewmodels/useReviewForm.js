import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isTimeout } from '../services/api';
import reviewService from '../services/reviewService';
import { useUser } from '../store/UserContext';
import { searchCatalogue } from '../models/catalogue';
import { reviewSubmittedMessage } from '../models/Review';
import { clearDraft, readDraft, saveDraft } from '../models/reviewDraft';
import { reviewErrors, reviewPayload } from '../models/reviewForm';
import { useCatalogue } from './useCatalogue';
import { scoresChanged } from './scoresVersion';

const LIST = { bakery: 'bakeries', product: 'products' };
const SHOWN = 5; // before anything is typed

// Reviewing needs an account. While `wanted`, a visitor who isn't logged in goes to
// the login page, which sends them back with the same state (models/afterLogin.js).
export const useReviewLogin = ({ wanted, kind, itemId, replace = false, onLeave }) => {
  const { currentUser, isLoading } = useUser();
  const { pathname, search } = useLocation();
  const from = pathname + search;
  const navigate = useNavigate();

  useEffect(() => {
    if (!wanted || isLoading || currentUser) return;
    onLeave?.();
    navigate('/login', {
      replace,
      state: { from, reviewIntent: true, reviewType: kind, itemId },
    });
  }, [wanted, isLoading, currentUser, kind, itemId, from, replace, onLeave, navigate]);

  return Boolean(wanted && currentUser);
};

// The pages /bakery-rating and /product-rating
export const useRatingPage = (kind) => {
  const { state } = useLocation();
  const itemId = state?.reviewType === kind ? state.itemId : undefined;
  return { ready: useReviewLogin({ wanted: true, kind, itemId, replace: true }), itemId };
};

export const useReviewForm = ({ initialKind, initialItem = null, initialItemId = null }) => {
  const { currentUser } = useUser();
  const { pathname, search } = useLocation();
  // What was typed when the session ended, if it is about this item
  const [draft] = useState(() => {
    const kept = readDraft(currentUser?.id);
    const wanted = initialItem?.id ?? initialItemId;
    return kept && (!wanted || (kept.kind === initialKind && kept.itemId === wanted)) ? kept : null;
  });
  const [chosenKind, setKind] = useState(draft?.kind ?? null);
  const [query, setQuery] = useState('');
  // undefined until the visitor picks or changes something: then the initial item counts
  const [picked, setPicked] = useState(undefined);
  const [score, setScore] = useState(draft?.score ?? null);
  const [subScores, setSubScores] = useState(draft?.subScores ?? {});
  const [comment, setComment] = useState(draft?.comment ?? '');
  const [errors, setErrors] = useState({});
  const [shaking, setShaking] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [posted, setPosted] = useState(null);
  const hasPosted = useRef(false);
  const isOpen = useRef(true);

  // The page behind gets the new scores once the form closes. Sooner could remove the
  // "no reviews yet" block that this dialog belongs to, and the dialog with it.
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
      clearDraft(); // closed by the visitor; a page that is left for the login page never gets here
      if (hasPosted.current) scoresChanged();
    };
  }, []);

  const { status, catalogue, retry } = useCatalogue();
  // No pastries listed yet: start with the bakeries, not with an empty list
  const noPastries = status === 'ready' && catalogue.products.length === 0 && !initialItem;
  const kind = chosenKind ?? (noPastries ? 'bakery' : initialKind);
  const all = catalogue[LIST[kind]];
  // The catalogue's version of the item also has its bakery and picture
  const wantedId = initialItem?.id ?? initialItemId ?? draft?.itemId;
  const initial = (wantedId ? all.find((i) => i.id === wantedId) : null) ?? initialItem;
  const item = picked === undefined ? initial : picked;
  const found = query.trim() ? searchCatalogue(query, catalogue, Infinity)[LIST[kind]] : all.slice(0, SHOWN);

  const clearError = (field) => setErrors((old) => ({ ...old, [field]: undefined, form: undefined }));

  const changeKind = (next) => {
    if (next === kind) return;
    // Keep the words when they also find something of the other kind
    if (!searchCatalogue(query, catalogue)[LIST[next]].length) setQuery('');
    setKind(next);
    setPicked(null);
    setSubScores({});
  };

  // Returns the first field that needs attention, or null when the review is posted
  const submit = async () => {
    if (isSubmitting) return null;
    const problems = reviewErrors({ score, comment });
    setErrors(problems);
    const [first] = Object.keys(problems);
    if (first) {
      setShaking(first);
      return first;
    }
    setIsSubmitting(true);
    saveDraft({ userId: currentUser?.id, from: pathname + search, kind, itemId: item.id, score, subScores, comment });
    try {
      const review = reviewPayload({ kind, item, score, subScores, comment });
      const created = await (kind === 'bakery'
        ? reviewService.createBakeryReview(review)
        : reviewService.createProductReview(review));
      clearDraft();
      if (!isOpen.current) {
        scoresChanged(); // closed while posting
        return null;
      }
      hasPosted.current = true;
      setPosted({ item, score, message: reviewSubmittedMessage(created, kind) });
      return null;
    } catch (error) {
      setErrors({
        form: isTimeout(error)
          ? 'This took too long, so your score may already be posted. Look at your profile before you post it again.'
          : error.message,
      });
      setShaking('form');
      return 'form';
    } finally {
      setIsSubmitting(false);
    }
  };

  const startOver = () => {
    setPosted(null);
    setPicked(null);
    setQuery('');
    setScore(null);
    setSubScores({});
    setComment('');
    setErrors({});
  };

  return {
    kind, changeKind,
    query, setQuery,
    status, retry, found,
    isEmpty: status === 'ready' && all.length === 0,
    item,
    // Focus follows only what the visitor did, not the first render
    hasChanged: picked !== undefined,
    pick: setPicked,
    // The optional scores were about the old item, and are folded away for the next one
    unpick: () => { setPicked(null); setSubScores({}); },
    score,
    setScore: (value) => { setScore(value); clearError('score'); },
    subScores,
    setSubScore: (field, value) => setSubScores((old) => ({ ...old, [field]: value })),
    comment,
    setComment: (value) => { setComment(value); clearError('comment'); },
    errors, shaking,
    stopShaking: () => setShaking(null),
    isSubmitting, submit,
    posted, startOver,
  };
};
