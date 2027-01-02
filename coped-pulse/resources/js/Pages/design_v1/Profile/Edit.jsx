import { useEffect, useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';
import StaffLayout from '@/Layouts/design_v1/StaffLayout';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import { EyeIcon, EyeOffIcon } from '@/Components/flat/icons';
import PreferenceToggles from '@/Components/PreferenceToggles';
import { useT, usePreferences } from '@/i18n/Preferences';

export default function Edit({ user, stats = {} }) {
    const t = useT();
    const { lang } = usePreferences();
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [cropSource, setCropSource] = useState(null);
    const [cropImageUrl, setCropImageUrl] = useState(null);
    const [cropImageSize, setCropImageSize] = useState(null);
    const [cropFrameSize, setCropFrameSize] = useState(0);
    const [cropZoom, setCropZoom] = useState(1);
    const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
    const [cropError, setCropError] = useState('');
    const cropFrameRef = useRef(null);
    const cropImageRef = useRef(null);
    const cropDragRef = useRef(null);

    // Select layout based on role
    const isStaffOrCoord = user?.role === 'staff' || user?.role === 'coordinator';
    const Layout = isStaffOrCoord ? StaffLayout : LearnerLayout;

    // Avatar initials
    const initials = user?.name
        ? user.name
              .split(' ')
              .map((n) => n[0])
              .filter(Boolean)
              .slice(0, 2)
              .join('')
              .toUpperCase()
        : 'U';

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const d = new Date(dateString);
        return d.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Role configuration
    const roleConfig = {
        coordinator: {
            label: t('profile.roleCoordinator'),
            badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
        },
        staff: {
            label: t('profile.roleStaff'),
            badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        },
        learner: {
            label: t('profile.roleLearner'),
            badgeBg: 'bg-blue-100 text-blue-900 border-blue-300',
        },
    };

    const currentRole = roleConfig[user?.role] || roleConfig.learner;

    const getCropDimensions = (zoom = cropZoom) => {
        const image = cropImageRef.current;
        const frameSize = cropFrameRef.current?.clientWidth || cropFrameSize;
        if (!image?.naturalWidth || !image?.naturalHeight || !frameSize) return null;

        const scale = Math.max(frameSize / image.naturalWidth, frameSize / image.naturalHeight) * zoom;
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        return {
            frameSize,
            scale,
            width,
            height,
            maxX: Math.max(0, (width - frameSize) / 2),
            maxY: Math.max(0, (height - frameSize) / 2),
        };
    };

    const clampCropPosition = (position, zoom = cropZoom) => {
        const dimensions = getCropDimensions(zoom);
        if (!dimensions) return position;
        return {
            x: Math.max(-dimensions.maxX, Math.min(dimensions.maxX, position.x)),
            y: Math.max(-dimensions.maxY, Math.min(dimensions.maxY, position.y)),
        };
    };

    // Profile Info Form
    const {
        data: profileData,
        setData: setProfileData,
        post: postProfile,
        processing: profileProcessing,
        errors: profileErrors,
        recentlySuccessful: profileSuccess,
    } = useForm({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        preferred_course_group: user?.preferred_course_group || 'all',
        profile_photo: null,
        _method: 'patch',
    });

    useEffect(() => {
        if (!cropSource) {
            setCropImageUrl(null);
            return undefined;
        }

        const imageUrl = URL.createObjectURL(cropSource);
        setCropImageUrl(imageUrl);
        return () => URL.revokeObjectURL(imageUrl);
    }, [cropSource]);

    useEffect(() => {
        if (!profileData.profile_photo) {
            setPhotoPreview(null);
            return undefined;
        }

        const previewUrl = URL.createObjectURL(profileData.profile_photo);
        setPhotoPreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [profileData.profile_photo]);

    const submitProfile = (e) => {
        e.preventDefault();
        postProfile(route('profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setProfileData('profile_photo', null),
        });
    };

    const beginPhotoCrop = (file) => {
        if (!file) return;
        setCropZoom(1);
        setCropPosition({ x: 0, y: 0 });
        setCropImageSize(null);
        setCropError('');
        setCropSource(file);
    };

    const handleCropPointerDown = (event) => {
        if (!getCropDimensions()) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        cropDragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            position: cropPosition,
        };
    };

    const handleCropPointerMove = (event) => {
        const drag = cropDragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        setCropPosition(clampCropPosition({
            x: drag.position.x + event.clientX - drag.startX,
            y: drag.position.y + event.clientY - drag.startY,
        }));
    };

    const applyPhotoCrop = () => {
        const image = cropImageRef.current;
        const dimensions = getCropDimensions();
        if (!image || !dimensions) return;

        const canvas = document.createElement('canvas');
        const outputSize = 512;
        const sourceSize = dimensions.frameSize / dimensions.scale;
        const sourceX = (image.naturalWidth - sourceSize) / 2 - cropPosition.x / dimensions.scale;
        const sourceY = (image.naturalHeight - sourceSize) / 2 - cropPosition.y / dimensions.scale;
        canvas.width = outputSize;
        canvas.height = outputSize;
        const context = canvas.getContext('2d');

        if (!context) {
            setCropError(t('profile.cropErr1'));
            return;
        }

        context.drawImage(
            image,
            sourceX,
            sourceY,
            sourceSize,
            sourceSize,
            0,
            0,
            outputSize,
            outputSize
        );
        canvas.toBlob((blob) => {
            if (!blob) {
                setCropError(t('profile.cropErr2'));
                return;
            }

            setProfileData('profile_photo', new File([blob], 'profile-photo.jpg', { type: 'image/jpeg' }));
            setCropSource(null);
        }, 'image/jpeg', 0.9);
    };

    // Password Update Form
    const {
        data: passwordData,
        setData: setPasswordData,
        put: putPassword,
        processing: passwordProcessing,
        errors: passwordErrors,
        reset: resetPassword,
        recentlySuccessful: passwordSuccess,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitPassword = (e) => {
        e.preventDefault();
        putPassword(route('profile.password'), {
            preserveScroll: true,
            onSuccess: () => resetPassword(),
        });
    };

    const cropDimensions = cropImageSize ? getCropDimensions() : null;

    return (
        <Layout>
            <Head title={t('menu.account')} />

            <div className="space-y-6">
                {cropSource && (
                    <div
                        className="motion-overlay fixed inset-0 z-[120] flex items-center justify-center bg-[#0F172A]/70 p-4"
                        role="presentation"
                        onMouseDown={(event) => {
                            if (event.target === event.currentTarget) setCropSource(null);
                        }}
                    >
                        <section
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="profile-photo-crop-title"
                            className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
                        >
                            <h2 id="profile-photo-crop-title" className="font-display text-xl font-extrabold text-[#0F172A]">
                                {t('profile.moveScale')}
                            </h2>
                            <p className="mt-1 text-sm text-[#64748B]">
                                {t('profile.dragHint')}
                            </p>

                            <div className="my-5 flex justify-center">
                                <div
                                    ref={cropFrameRef}
                                    className="relative aspect-square w-[min(80vw,20rem)] touch-none select-none overflow-hidden rounded-full bg-[#1E293B] ring-2 ring-[#CBD5E1] cursor-grab active:cursor-grabbing"
                                    onPointerDown={handleCropPointerDown}
                                    onPointerMove={handleCropPointerMove}
                                    onPointerUp={() => { cropDragRef.current = null; }}
                                    onPointerCancel={() => { cropDragRef.current = null; }}
                                >
                                    {cropImageUrl && (
                                        <img
                                            ref={cropImageRef}
                                            src={cropImageUrl}
                                            alt={t('profile.cropAlt')}
                                            draggable="false"
                                            onLoad={(event) => {
                                                setCropImageSize({
                                                    width: event.currentTarget.naturalWidth,
                                                    height: event.currentTarget.naturalHeight,
                                                });
                                                setCropFrameSize(cropFrameRef.current?.clientWidth || 320);
                                            }}
                                            className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
                                            style={cropDimensions ? {
                                                width: `${cropDimensions.width}px`,
                                                height: `${cropDimensions.height}px`,
                                                transform: `translate(-50%, -50%) translate(${cropPosition.x}px, ${cropPosition.y}px)`,
                                            } : { visibility: 'hidden' }}
                                        />
                                    )}
                                </div>
                            </div>

                            <label htmlFor="profile-photo-zoom" className="block text-xs font-bold text-[#334155]">
                                {t('profile.zoom')}
                            </label>
                            <input
                                id="profile-photo-zoom"
                                type="range"
                                min="1"
                                max="3"
                                step="0.01"
                                value={cropZoom}
                                onChange={(event) => {
                                    const nextZoom = Number(event.target.value);
                                    setCropZoom(nextZoom);
                                    setCropPosition((position) => clampCropPosition(position, nextZoom));
                                }}
                                className="mt-2 w-full accent-[#111827]"
                            />
                            {cropError && <p className="mt-2 text-xs font-bold text-red-600">{cropError}</p>}

                            <div className="mt-5 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setCropSource(null)}
                                    className="min-h-10 rounded-md border border-[#D1D5DB] px-4 text-sm font-bold text-[#334155] hover:bg-[#F8FAFC]"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="button"
                                    disabled={!cropDimensions}
                                    onClick={applyPhotoCrop}
                                    className="min-h-10 rounded-md bg-[#111827] px-4 text-sm font-bold text-white hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {t('profile.usePhoto')}
                                </button>
                            </div>
                        </section>
                    </div>
                )}

                {/* Back Link */}
                <div>
                    <CourseBackLink
                        href={isStaffOrCoord ? route('dashboard') : route('portal')}
                        label={isStaffOrCoord ? t('profile.backStudio') : t('profile.backCourses')}
                    />
                </div>

                {/* Page Title & Subtitle */}
                <div className="border-b-2 border-[#E5E7EB] pb-5">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight font-display">
                        {t('menu.account')}
                    </h1>
                    <p className="mt-1 text-sm sm:text-base text-gray-600">
                        {t('profile.subtitle')}
                    </p>
                </div>

                {/* 2-Column Responsive Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left Column: Forms */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Card 1: About Me & Personal Info */}
                        <div className="bg-white border-2 border-[#E5E7EB] rounded-lg p-5 sm:p-6 space-y-6">
                            {/* Card Header with Identity Block */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-[#E5E7EB]">
                                <div className="flex items-center gap-3.5">
                                    <label className="group relative block h-14 w-14 shrink-0 cursor-pointer rounded-md focus-within:ring-2 focus-within:ring-[#3B82F6] focus-within:ring-offset-2" title={t('profile.changePhoto')}>
                                        {photoPreview || user?.profile_photo_url ? (
                                            <img
                                                src={photoPreview || user.profile_photo_url}
                                                alt={t('profile.photoAlt', { name: user?.name || t('profile.user') })}
                                                className="h-14 w-14 rounded-md border border-[#E5E7EB] object-cover"
                                            />
                                        ) : (
                                            <span className="flex h-14 w-14 select-none items-center justify-center rounded-md bg-[#111827] font-display text-xl font-black text-white">
                                                {initials}
                                            </span>
                                        )}
                                        <span className="absolute inset-0 flex items-end justify-center rounded-md bg-black/0 pb-1 text-[9px] font-bold text-white opacity-0 transition-opacity group-hover:bg-black/40 group-hover:opacity-100">
                                            {t('profile.edit')}
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="sr-only"
                                            aria-label={t('profile.changePhoto')}
                                            onChange={(event) => {
                                                beginPhotoCrop(event.target.files?.[0]);
                                                event.target.value = '';
                                            }}
                                        />
                                    </label>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h2 className="font-display font-extrabold text-xl text-[#111827]">
                                                {user?.name}
                                            </h2>
                                            <span
                                                className={`px-2 py-0.5 text-[10px] font-black uppercase rounded border ${currentRole.badgeBg}`}
                                            >
                                                {currentRole.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {t('profile.memberSince', { date: formatDate(user?.created_at), id: user?.id })}
                                        </p>
                                    </div>
                                </div>
                                {profileErrors.profile_photo && (
                                    <p className="text-xs font-bold text-red-600">{profileErrors.profile_photo}</p>
                                )}
                            </div>

                            {/* Flash Success Notification for Profile */}
                            {profileSuccess && (
                                <div className="p-3 bg-emerald-50 border-2 border-[#10B981] rounded text-xs font-bold text-[#065F46] flex items-center gap-2">
                                    <span className="w-4 h-4 bg-[#10B981] text-white rounded-full flex items-center justify-center text-[10px]">✓</span>
                                    <span>{t('profile.profileUpdated')}</span>
                                </div>
                            )}

                            {/* Profile Info Form */}
                            <form onSubmit={submitProfile} className="space-y-4">
                                <div>
                                    <label htmlFor="name" className="block text-xs font-bold text-[#111827] mb-1">
                                        {t('profile.fullName')}
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        required
                                        value={profileData.name}
                                        onChange={(e) => setProfileData('name', e.target.value)}
                                        className="w-full text-xs font-medium border-2 border-[#E5E7EB] rounded-md px-3.5 py-2.5 min-h-[44px] text-[#111827] placeholder-gray-400 focus:outline-none focus:border-[#111827] bg-[#F9FAFB] focus:bg-white transition-colors"
                                        placeholder={t('profile.namePlaceholder')}
                                    />
                                    {profileErrors.name && (
                                        <p className="mt-1 text-xs font-bold text-red-600">{profileErrors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="email" className="block text-xs font-bold text-[#111827] mb-1">
                                        {t('profile.email')}
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        required
                                        value={profileData.email}
                                        onChange={(e) => setProfileData('email', e.target.value)}
                                        className="w-full text-xs font-medium border-2 border-[#E5E7EB] rounded-md px-3.5 py-2.5 min-h-[44px] text-[#111827] placeholder-gray-400 focus:outline-none focus:border-[#111827] bg-[#F9FAFB] focus:bg-white transition-colors"
                                        placeholder="user@example.com"
                                    />
                                    {profileErrors.email && (
                                        <p className="mt-1 text-xs font-bold text-red-600">{profileErrors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label htmlFor="phone" className="block text-xs font-bold text-[#111827]">
                                            {t('profile.phoneOptional')}
                                        </label>
                                    </div>
                                    <input
                                        id="phone"
                                        type="tel"
                                        value={profileData.phone}
                                        onChange={(e) => setProfileData('phone', e.target.value)}
                                        className="w-full text-xs font-medium border-2 border-[#E5E7EB] rounded-md px-3.5 py-2.5 min-h-[44px] text-[#111827] placeholder-gray-400 focus:outline-none focus:border-[#111827] bg-[#F9FAFB] focus:bg-white transition-colors"
                                        placeholder="+60 12-345 6789"
                                    />
                                    <p className="mt-1 text-[11px] text-gray-500">
                                        {user?.role === 'learner'
                                            ? t('profile.phoneHintLearner')
                                            : t('profile.phoneHintStaff')}
                                    </p>
                                    {profileErrors.phone && (
                                        <p className="mt-1 text-xs font-bold text-red-600">{profileErrors.phone}</p>
                                    )}
                                </div>

                                <div className="pt-2 flex items-center justify-end">
                                    <button
                                        type="submit"
                                        disabled={profileProcessing}
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-xs px-6 py-2.5 rounded-md min-h-[44px] transition-transform active:scale-[0.98] disabled:opacity-50"
                                    >
                                        <span>{profileProcessing ? t('profile.saving') : t('profile.saveChanges')}</span>
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Card 2: Security & Password Update */}
                        <div id="password" className="bg-white border-2 border-[#E5E7EB] rounded-lg p-5 sm:p-6 space-y-6 scroll-mt-20">
                            <div className="pb-4 border-b-2 border-[#E5E7EB]">
                                <div className="flex items-center gap-2">
                                    <h2 className="font-display font-extrabold text-xl text-[#111827]">
                                        {t('menu.password')}
                                    </h2>
                                </div>
                                <p className="text-xs text-gray-600 mt-1">
                                    {t('profile.passwordHint')}
                                </p>
                            </div>

                            {/* Flash Success Notification for Password */}
                            {passwordSuccess && (
                                <div className="p-3 bg-emerald-50 border-2 border-[#10B981] rounded text-xs font-bold text-[#065F46] flex items-center gap-2">
                                    <span className="w-4 h-4 bg-[#10B981] text-white rounded-full flex items-center justify-center text-[10px]">✓</span>
                                    <span>{t('profile.passwordUpdated')}</span>
                                </div>
                            )}

                            {/* Password Form */}
                            <form onSubmit={submitPassword} className="space-y-4">
                                <div>
                                    <label htmlFor="current_password" className="block text-xs font-bold text-[#111827] mb-1">
                                        {t('profile.currentPassword')}
                                    </label>
                                    <div className="relative w-full">
                                        <input
                                            id="current_password"
                                            type={showCurrentPassword ? 'text' : 'password'}
                                            required
                                            value={passwordData.current_password}
                                            onChange={(e) => setPasswordData('current_password', e.target.value)}
                                            className="w-full text-xs font-medium border-2 border-[#E5E7EB] rounded-md pl-3.5 pr-11 py-2.5 min-h-[44px] text-[#111827] placeholder-gray-400 focus:outline-none focus:border-[#111827] bg-[#F9FAFB] focus:bg-white transition-colors"
                                            placeholder="••••••••"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#111827] p-1 rounded transition-colors"
                                            aria-label={showCurrentPassword ? t('profile.hidePassword') : t('profile.showPassword')}
                                            tabIndex={-1}
                                        >
                                            {showCurrentPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {passwordErrors.current_password && (
                                        <p className="mt-1 text-xs font-bold text-red-600">{passwordErrors.current_password}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="password_new" className="block text-xs font-bold text-[#111827] mb-1">
                                        {t('profile.newPassword')}
                                    </label>
                                    <div className="relative w-full">
                                        <input
                                            id="password_new"
                                            type={showNewPassword ? 'text' : 'password'}
                                            required
                                            value={passwordData.password}
                                            onChange={(e) => setPasswordData('password', e.target.value)}
                                            className="w-full text-xs font-medium border-2 border-[#E5E7EB] rounded-md pl-3.5 pr-11 py-2.5 min-h-[44px] text-[#111827] placeholder-gray-400 focus:outline-none focus:border-[#111827] bg-[#F9FAFB] focus:bg-white transition-colors"
                                            placeholder={t('profile.minChars')}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#111827] p-1 rounded transition-colors"
                                            aria-label={showNewPassword ? t('profile.hidePassword') : t('profile.showPassword')}
                                            tabIndex={-1}
                                        >
                                            {showNewPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {passwordErrors.password && (
                                        <p className="mt-1 text-xs font-bold text-red-600">{passwordErrors.password}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="password_confirmation" className="block text-xs font-bold text-[#111827] mb-1">
                                        {t('profile.confirmNew')}
                                    </label>
                                    <div className="relative w-full">
                                        <input
                                            id="password_confirmation"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            required
                                            value={passwordData.password_confirmation}
                                            onChange={(e) => setPasswordData('password_confirmation', e.target.value)}
                                            className="w-full text-xs font-medium border-2 border-[#E5E7EB] rounded-md pl-3.5 pr-11 py-2.5 min-h-[44px] text-[#111827] placeholder-gray-400 focus:outline-none focus:border-[#111827] bg-[#F9FAFB] focus:bg-white transition-colors"
                                            placeholder={t('profile.retype')}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#111827] p-1 rounded transition-colors"
                                            aria-label={showConfirmPassword ? t('profile.hidePassword') : t('profile.showPassword')}
                                            tabIndex={-1}
                                        >
                                            {showConfirmPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {passwordErrors.password_confirmation && (
                                        <p className="mt-1 text-xs font-bold text-red-600">{passwordErrors.password_confirmation}</p>
                                    )}
                                </div>

                                <div className="pt-2 flex items-center justify-end">
                                    <button
                                        type="submit"
                                        disabled={passwordProcessing}
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-xs px-6 py-2.5 rounded-md min-h-[44px] transition-transform active:scale-[0.98] disabled:opacity-50"
                                    >
                                        <span>{passwordProcessing ? t('profile.updating') : t('profile.updatePassword')}</span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right Column: Academic & Security Sidebar */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Card 3: Learning / Teaching Summary */}
                        <div className="bg-white border-2 border-[#E5E7EB] rounded-lg p-5 sm:p-6 space-y-4">
                            <h3 className="font-display font-extrabold text-base text-[#111827] uppercase tracking-wider pb-3 border-b-2 border-[#E5E7EB]">
                                {isStaffOrCoord ? t('profile.teachingOverview') : t('profile.learningSummary')}
                            </h3>

                            {!isStaffOrCoord ? (
                                <div className="space-y-3">
                                    <div className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-md flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-xs font-bold text-gray-700">{t('profile.enrolledCourses')}</span>
                                        </div>
                                        <span className="font-display font-black text-base text-[#111827]">
                                            {stats?.courses_enrolled ?? 0}
                                        </span>
                                    </div>

                                    <div className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-md flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-xs font-bold text-gray-700">{t('profile.completedCourses')}</span>
                                        </div>
                                        <span className="font-display font-black text-base text-[#111827]">
                                            {stats?.courses_completed ?? 0}
                                        </span>
                                    </div>

                                    <div className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-md flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-xs font-bold text-gray-700">{t('profile.verifiedCerts')}</span>
                                        </div>
                                        <span className="font-display font-black text-base text-[#111827]">
                                            {stats?.certificates_earned ?? 0}
                                        </span>
                                    </div>

                                    <div className="pt-2 space-y-2">
                                        <Link
                                            href={route('portal')}
                                            className="w-full inline-flex cursor-pointer items-center justify-center bg-[#111827] hover:bg-gray-800 hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 text-white font-bold text-xs py-2.5 px-3 rounded-md min-h-[44px] transition-all"
                                        >
                                            {t('profile.goCourses')}
                                        </Link>
                                        <Link
                                            href={route('learner.catalog')}
                                            className="w-full inline-flex cursor-pointer items-center justify-center bg-white hover:bg-[#F3F4F6] hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 text-[#111827] border-2 border-[#E5E7EB] hover:border-[#111827] font-bold text-xs py-2.5 px-3 rounded-md min-h-[44px] transition-all"
                                        >
                                            {t('alerts.browse')}
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-md flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-lg">📁</span>
                                            <span className="text-xs font-bold text-gray-700">{t('profile.curriculaManaged')}</span>
                                        </div>
                                        <span className="font-display font-black text-base text-[#111827]">
                                            {stats?.courses_managed ?? 0}
                                        </span>
                                    </div>

                                    <div className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-md flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-lg">👥</span>
                                            <span className="text-xs font-bold text-gray-700">{t('profile.enrolledStudents')}</span>
                                        </div>
                                        <span className="font-display font-black text-base text-blue-600">
                                            {stats?.total_students ?? 0}
                                        </span>
                                    </div>

                                    <div className="pt-2 space-y-2">
                                        <Link
                                            href={route('staff.courses.index')}
                                            className="w-full inline-flex items-center justify-center gap-2 bg-[#111827] hover:bg-black text-white font-bold text-xs py-2.5 px-3 rounded-md min-h-[44px] transition-colors"
                                        >
                                            <span>{t('profile.manageAll')}</span>
                                            <span>→</span>
                                        </Link>
                                        <Link
                                            href={route('dashboard')}
                                            className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F3F4F6] text-[#111827] border-2 border-[#E5E7EB] hover:border-[#111827] font-bold text-xs py-2.5 px-3 rounded-md min-h-[44px] transition-colors"
                                        >
                                            <span>{t('profile.viewStudio')}</span>
                                            <span>↗</span>
                                        </Link>
                                    </div>
                                </div>
                            )}

                        </div>

                        {user?.role === 'learner' && (
                            <div className="bg-white border-2 border-[#E5E7EB] rounded-lg p-5 sm:p-6 space-y-4">
                                <div className="pb-3 border-b-2 border-[#E5E7EB]">
                                    <h3 className="font-display font-extrabold text-base text-[#111827]">
                                        {t('profile.coursePrefs')}
                                    </h3>
                                    <p className="text-xs text-gray-600 mt-1">
                                        {t('profile.coursePrefsHint')}
                                    </p>
                                </div>
                                <div>
                                    <label htmlFor="preferred_course_group" className="block text-xs font-bold text-[#111827] mb-1">
                                        {t('profile.preferredGroup')}
                                    </label>
                                    <select
                                        id="preferred_course_group"
                                        value={profileData.preferred_course_group}
                                        onChange={(e) => setProfileData('preferred_course_group', e.target.value)}
                                        className="w-full text-xs font-medium border-2 border-[#E5E7EB] rounded-md px-3.5 py-2.5 min-h-[44px] text-[#111827] focus:outline-none focus:border-[#111827] bg-[#F9FAFB] focus:bg-white transition-colors"
                                    >
                                        <option value="professional">{t('profile.groupProfessional')}</option>
                                        <option value="primary">{t('profile.groupPrimary')}</option>
                                        <option value="secondary">{t('profile.groupSecondary')}</option>
                                        <option value="all">{t('common.all')}</option>
                                    </select>
                                    <p className="mt-1 text-[11px] text-gray-500">
                                        {t('profile.saveSelectionHint')}
                                    </p>
                                    {profileErrors.preferred_course_group && (
                                        <p className="mt-1 text-xs font-bold text-red-600">
                                            {profileErrors.preferred_course_group}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Preferences: language and theme */}
                        <div className="bg-white border-2 border-[#E5E7EB] rounded-lg p-4">
                            <h3 className="text-xs font-black uppercase tracking-wider text-[#111827] px-3 pb-1">{t('pref.title')}</h3>
                            <PreferenceToggles />
                        </div>

                        {/* Card 4: Security Advisory Notice */}
                        <div className="bg-[#FEF3C7] border-2 border-[#F59E0B] p-4 rounded-lg space-y-2 text-xs text-[#111827]">
                            <div className="flex items-center gap-2 font-black text-[#92400E]">
                                <span className="text-base">ⓘ</span>
                                <span>{t('profile.securityAdvisory')}</span>
                            </div>
                            <p className="leading-relaxed">
                                {t('profile.securityText')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
