import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { X, User, Heart, CalendarDays, LogOut, Settings, Save, LoaderCircle, MoreVertical } from 'lucide-react';
import { logout, updateProfileSuccess } from '../redux/AuthSlice';
import API from '../api';

const initialProfileForm = {
  name: '',
  dateOfBirth: '',
  gender: '',
};

const ProfileSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState(initialProfileForm);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      dateOfBirth: user?.dateOfBirth || '',
      gender: user?.gender || '',
    });
  }, [user, isOpen]);

  const handleNavigation = (path) => {
    onClose();
    navigate(path);
  };

  const handleLogout = () => {
    dispatch(logout());
    onClose();
    navigate('/');
    window.location.reload();
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setIsSavingProfile(true);
    setFeedback({ type: '', message: '' });

    try {
      const payload = {
        name: profileForm.name.trim() || null,
        dateOfBirth: profileForm.dateOfBirth || null,
        gender: profileForm.gender || null,
      };

      await API.patch('/users/profile', payload);
      const refreshedProfile = await API.get('/users/profile');
      dispatch(updateProfileSuccess(refreshedProfile.data));
      setFeedback({ type: 'success', message: 'Profile updated successfully.' });
      setIsEditingProfile(false);
    } catch (error) {
      console.error('Error updating profile', error);
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Could not update your profile.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={onClose}
      />

      <div
        className={`fixed top-0 left-0 h-full w-72 bg-white z-50 border-r border-slate-200 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center text-sm font-semibold">
              {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 text-sm leading-tight">{user?.name || 'Guest User'}</h2>
              <p className="text-slate-400 text-xs leading-tight">Account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4">

          {/* Main nav */}
          <div className="space-y-0.5">
            <button
              onClick={() => handleNavigation('/profile')}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-600 font-medium rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <CalendarDays className="w-4 h-4 text-slate-400" />
              My Trips
            </button>

            <button
              onClick={() => handleNavigation('/favourites')}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-600 font-medium rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <Heart className="w-4 h-4 text-slate-400" />
              My Favourites
            </button>
          </div>

          {/* Section label */}
          <p className="px-3 mt-5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Settings
          </p>

          <div className="space-y-0.5">
            <button
              onClick={() => {
                setIsEditingProfile((current) => !current);
                setFeedback({ type: '', message: '' });
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isEditingProfile
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Settings className="w-4 h-4 text-slate-400" />
              Edit Profile
            </button>
          </div>

          {isEditingProfile && (
            <div className="mt-3 px-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                {feedback.message && (
                  <div
                    className={`mb-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                      feedback.type === 'error'
                        ? 'border-red-200 bg-red-50 text-red-600'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {feedback.message}
                  </div>
                )}

                <form onSubmit={handleProfileSave} className="space-y-3">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-500">Full name</span>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, name: event.target.value }))
                      }
                      disabled={isSavingProfile}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100"
                      placeholder="Your full name"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-500">Date of birth</span>
                    <input
                      type="date"
                      value={profileForm.dateOfBirth}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, dateOfBirth: event.target.value }))
                      }
                      disabled={isSavingProfile}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-500">Gender</span>
                    <select
                      value={profileForm.gender}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, gender: event.target.value }))
                      }
                      disabled={isSavingProfile}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                      <option value="">Prefer not to say</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHERS">Others</option>
                    </select>
                  </label>

                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-white bg-slate-900 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {isSavingProfile ? (
                      <>
                        <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                        Saving
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        Save changes
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Footer — user row like the reference */}
        <div className="border-t border-slate-100 px-3 py-3">
          <div className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-semibold text-slate-600 shrink-0">
                {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{user?.name || 'Guest User'}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email || 'Sign in to book'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Log out"
              className="p-1 text-slate-400 hover:text-slate-600 shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileSidebar;