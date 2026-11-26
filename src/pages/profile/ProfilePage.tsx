import React, { useState } from 'react';
import { User, Shield, CheckCircle2, Award, Calendar, Wallet } from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { useAccountStore } from '../../store/accountStore';

export const ProfilePage: React.FC = () => {
  const { profile, user, updateProfile } = useAuthStore();
  const { accounts } = useAccountStore();

  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [country, setCountry] = useState(profile?.country || 'US');
  const [experienceLevel, setExperienceLevel] = useState(profile?.experience_level || 'intermediate');
  const [bio, setBio] = useState(profile?.bio || 'Full-time price action & momentum trader.');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      display_name: displayName,
      country,
      experience_level: experienceLevel as any,
      bio,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Trader Profile
        </h1>
        <p className="text-xs text-slate-400">
          Personal identification, experience accreditation, and account profile
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card Summary */}
        <Card className="p-5 border-slate-800 bg-slate-900/90 text-center space-y-4">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white font-extrabold text-2xl flex items-center justify-center mx-auto shadow-xl shadow-blue-500/20">
            {displayName.charAt(0).toUpperCase() || 'T'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{displayName || 'Trader'}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
          </div>
          <div className="flex justify-center gap-2">
            <Badge variant="profit" size="md" className="capitalize">
              {experienceLevel} Trader
            </Badge>
            <Badge variant="info" size="md">
              Pro Member
            </Badge>
          </div>
          <p className="text-xs text-slate-400 italic leading-relaxed pt-2 border-t border-slate-800">
            "{bio}"
          </p>
        </Card>

        {/* Edit Profile Form */}
        <Card className="lg:col-span-2 p-5 border-slate-800 bg-slate-900/90 space-y-5">
          <CardHeader className="pb-2 border-b-0 mb-1">
            <CardTitle>Profile Details</CardTitle>
          </CardHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Trader Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
              <Select
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="US">United States</option>
                <option value="IN">India</option>
                <option value="GB">United Kingdom</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
              </Select>
              <Select
                label="Experience Level"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as any)}
              >
                <option value="beginner">Beginner (&lt; 1 yr)</option>
                <option value="intermediate">Intermediate (1-3 yrs)</option>
                <option value="advanced">Advanced (3-5 yrs)</option>
                <option value="professional">Professional / Prop (5+ yrs)</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Trader Bio / Focus</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {savedSuccess ? (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> Profile updated successfully!
                </span>
              ) : <div />}

              <Button type="submit" variant="primary" size="sm">
                Save Profile
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};
