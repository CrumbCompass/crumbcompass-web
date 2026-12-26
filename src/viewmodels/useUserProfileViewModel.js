import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient, { isTimeout } from '../services/api';
import reviewService from '../services/reviewService';
import userService from '../services/userService';
import { useNotification } from '../store/NotificationContext';
import { useUser } from '../store/UserContext';
import { User } from '../models/User';
import { clearDraft } from '../models/reviewDraft';
import { bakeryPath, productPath } from '../seo/meta';
import { useCatalogue } from './useCatalogue';
import { useLatest } from './useLatest';
import { scoresChanged, useScoresVersion } from './scoresVersion';

const PAGE = 10;

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' }) : '';

export const useUserProfileViewModel = () => {
  const { currentUser, isLoading, logout, forgetLogin, setUser } = useUser();
  const { showSuccess } = useNotification();
  const navigate = useNavigate();
  const isLeaving = useRef(false);
  const userId = currentUser?.id;

  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [limit, setLimit] = useState(PAGE);

  const [form, setForm] = useState(null); // { username, email } while the edit dialog is open
  const [formError, setFormError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  // Set when an email change waits for the user to open the confirmation link
  const [pendingEmail, setPendingEmail] = useState(null);

  const [toDelete, setToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  const [closing, setClosing] = useState(null); // { password, error, isBusy } while the delete account dialog is open

  useEffect(() => {
    if (!isLoading && !currentUser && !isLeaving.current) navigate('/login', { replace: true });
  }, [isLoading, currentUser, navigate]);

  // The page of the reviewed item. Two shops can have the same name: the id tells which one.
  const { catalogue } = useCatalogue();
  const pathOf = ({ type, itemId, itemName }) =>
    type === 'product' ? productPath(itemId) : bakeryPath(catalogue.bakeries.find((b) => b.id === itemId) ?? { name: itemName });

  const version = useScoresVersion();
  const start = useLatest();

  const load = useCallback(async () => {
    const isLatest = start();
    try {
      const [recent, totals] = await Promise.all([
        reviewService.getUserRecentReviews(userId, limit),
        reviewService.getUserReviewStats(userId),
      ]);
      if (!isLatest()) return;
      setReviews(recent);
      setStats(totals);
      setStatus('ready');
    } catch {
      if (isLatest()) setStatus('error');
    }
  }, [userId, limit, start]);

  useEffect(() => {
    if (userId) load();
  }, [userId, load, version]);

  const openEdit = () => {
    setFormError(null);
    setForm({ username: currentUser.username || '', email: currentUser.email || '' });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);
    try {
      // A new email has to be confirmed first: the response keeps the old one and
      // sets pendingEmail until the link is opened.
      const updated = await apiClient.patch(`/users/${userId}`, {
        username: form.username.trim(),
        email: form.email.trim(),
      });
      // Logged out while saving, here or on a later page: stay logged out
      if (isLeaving.current) return;
      setUser((current) => (current?.id === userId ? User.fromApiResponse(updated) : current));
      setPendingEmail(updated.pendingEmail || null);
      setForm(null);
      showSuccess(
        updated.pendingEmail ? `Saved. Check ${updated.pendingEmail} for a link to confirm your new email.` : 'Profile updated.',
        updated.pendingEmail ? 8000 : 3000,
      );
    } catch (error) {
      setFormError(`Could not save your profile: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await reviewService.deleteReview(toDelete.id, toDelete.type);
      scoresChanged(); // also reloads this page
      setToDelete(null);
      showSuccess('Your review is deleted.');
    } catch (error) {
      setDeleteError(`Could not delete your review: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const downloadData = async () => {
    if (isDownloading) return;
    setDownloadError(null);
    setIsDownloading(true);
    try {
      const data = await userService.exportData(userId);
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'crumbcompass-data.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000); // Safari still reads it after the click
    } catch (error) {
      setDownloadError(`Could not download your data: ${error.message}`);
    } finally {
      setIsDownloading(false);
    }
  };

  const deleteAccount = async (event) => {
    event.preventDefault();
    if (closing.isBusy) return;
    setClosing((old) => ({ ...old, error: null, isBusy: true }));
    try {
      await userService.deleteAccount(userId, closing.password);
    } catch (error) {
      // No profile any more: an earlier try worked, but its answer got lost
      const isGone = error.status === 404 && /^User profile not found/.test(error.message);
      if (!isGone) {
        const message = isTimeout(error)
          ? "We don't know yet if your account is deleted. Wait a moment and try again."
          : `Could not delete your account: ${error.message}`;
        setClosing((old) => ({ ...old, error: message, isBusy: false }));
        return;
      }
    }
    isLeaving.current = true;
    clearDraft();
    forgetLogin();
    scoresChanged();
    navigate('/');
    showSuccess('Your account and your reviews are deleted.', 8000);
  };

  const handleLogout = () => {
    isLeaving.current = true;
    logout();
    navigate('/');
  };

  return {
    currentUser,
    memberSince: currentUser?.createdAt?.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
    pendingEmail,
    status, reviews, stats, pathOf,
    formatDate,
    retry: () => { setStatus('loading'); load(); },
    showMore: () => setLimit((old) => old + PAGE),
    form, openEdit, formError, isSaving, handleSave,
    changeForm: ({ target: { name, value } }) => setForm((old) => ({ ...old, [name]: value })),
    closeEdit: () => setForm(null),
    toDelete, deleteError, isDeleting, handleDelete,
    askDelete: (review) => { setDeleteError(null); setToDelete(review); },
    cancelDelete: () => setToDelete(null),
    downloadData, isDownloading, downloadError,
    closing, deleteAccount,
    askDeleteAccount: () => setClosing({ password: '', error: null, isBusy: false }),
    changePassword: ({ target: { value } }) => setClosing((old) => ({ ...old, password: value, error: null })),
    keepAccount: () => setClosing((old) => (old?.isBusy ? old : null)), // on its way: too late to stop
    handleLogout,
  };
};
