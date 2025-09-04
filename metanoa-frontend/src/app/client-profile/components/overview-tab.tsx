import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Mail, Phone, MapPin, Link as LinkIcon, Heart, Lightbulb, XCircle, Info, Target, Sparkles, Activity, AlertTriangle, Users, Clock, Award, Gamepad2, Coffee, ThumbsDown, AlertCircle, HelpCircle, MessageSquare, FileText, BookOpen, UserCheck, Shield, Zap, GraduationCap } from "lucide-react";
import overviewData from "./overview-data.json";

interface OverviewTabProps {
  selectedClient?: any;
}

/**
 * OverviewTab
 * - Renders the profile info card with avatar, name, role, simple stats and contact info
 * - Uses data from JSON file instead of hardcoded content
 */
export default function OverviewTab({ selectedClient }: OverviewTabProps) {
  const { t } = useTranslation();

  // Get icon component by name
  const getIconComponent = (iconName: string) => {
    const iconMap: { [key: string]: React.ComponentType<any> } = {
      Heart,
      Lightbulb,
      XCircle,
      Info,
      Target,
      Sparkles,
      Activity,
      AlertTriangle,
      Users,
      Clock,
      Award,
      Gamepad2,
      Coffee,
      ThumbsDown,
      AlertCircle,
      HelpCircle,
      MessageSquare,
      FileText,
      BookOpen,
      UserCheck,
      Shield,
      Zap
    };
    return iconMap[iconName] || Info;
  };

  // Derive display name and avatar from selectedClient if present, fallback to JSON data
  const displayName = selectedClient?.name || selectedClient?.header || overviewData.profile.displayName;
  const age = selectedClient?.age || '';
  const bio = selectedClient?.bio || overviewData.profile.bio;
  const avatarUrl = selectedClient?.picturePath || overviewData.profile.avatarUrl;

  // Use contact info from JSON data
  const { email, phone, address, website } = overviewData.profile.contact;

  return (
    // Using the proven pattern from goals dialog: separate grid containers for each row
    <div className="w-full min-w-0 space-y-6">
      {/* Row 1: Three cards - Profile + Contact Info + Bio */}
      <div className="!grid !grid-cols-1 lg:!grid-cols-3 gap-6 w-full min-h-0">
        {/* Profile Card - First card */}
        <Card className="min-w-0">
          <CardContent className="p-6">
            <div className="flex flex-col gap-6">
              {/* Avatar - Responsive sizing with proper padding */}
              <div className="flex flex-col items-center gap-4">
                <div className="w-40 h-40 sm:w-48 sm:h-48 lg:w-56 lg:h-56 rounded-lg overflow-hidden border border-border shadow-sm">
                  <img 
                    src={avatarUrl} 
                    alt={displayName} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const fallback = target.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="w-full h-full bg-muted flex items-center justify-center text-2xl font-semibold text-muted-foreground" style={{ display: 'none' }}>
                    {displayName?.slice(0, 2) || "NA"}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-semibold">{displayName}</div>
                  <div className="text-muted-foreground text-sm">
                    {age && String(age).length > 0 ? `${age} Years old` : ''}
                  </div>
                  {selectedClient.gender && (
                    <div className="text-muted-foreground text-sm">
                      {selectedClient.gender}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information Card - Second card */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>{t('clientProfile.overview.contactInformation')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {selectedClient.email && (
                <div className="flex items-center gap-3">
                  <Mail className="size-4 text-muted-foreground" />
                  <span className="text-sm">{selectedClient?.email}</span>
                </div>
              )}
              {selectedClient.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="size-4 text-muted-foreground" />
                  <span className="text-sm">{selectedClient?.phone}</span>
                </div>
              )}
              {selectedClient.address && (
                <div className="flex items-center gap-3">
                  <MapPin className="size-4 text-muted-foreground" />
                  <span className="text-sm">{selectedClient?.address}</span>
                </div>
              )}
              
            </div>
          </CardContent>
        </Card>

        {/* Bio Card - Third card */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>{t('clientProfile.overview.bio')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-900 leading-relaxed">
              {selectedClient.bio}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Two equal width cards - using goals dialog pattern */}
      <div className="!grid !grid-cols-1 lg:!grid-cols-2 gap-6 w-full min-h-0">
        <div className="bg-muted p-4 rounded-lg min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-5 h-5 text-red-500" fill="currentColor" />
            <h4 className="text-sm font-semibold text-gray-800">{t('clientProfile.cards.iLikeItWhen')}</h4>
          </div>
          <div className="space-y-2">
            {overviewData.cards.row2.left.items.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-2 bg-background rounded-md border border-border/50 min-h-[60px]">
                <div className="text-3xl">{item.emoji}</div>
                <div className="text-sm flex-1">
                  {item.label && (
                    <span className={`font-medium ${item.labelColor || 'text-gray-900'}`}>
                      {item.label}
                    </span>
                  )} {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-muted p-4 rounded-lg min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="w-5 h-5 text-black" fill="currentColor" />
            <h4 className="text-sm font-semibold text-gray-800">{t('clientProfile.cards.iLearnBestWhen')}</h4>
          </div>
          <div className="space-y-2">
            {overviewData.cards.row2.right.items.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-2 bg-background rounded-md border border-border/50 min-h-[60px]">
                <div className="text-3xl">{item.emoji}</div>
                <div className="text-sm flex-1">
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Two equal width cards - using goals dialog pattern */}
      <div className="!grid !grid-cols-1 lg:!grid-cols-2 gap-6 w-full min-h-0">
        <div className="bg-muted p-4 rounded-lg min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <ThumbsDown className="w-5 h-5 text-red-500" />
            <h4 className="text-sm font-semibold text-gray-800">{t('clientProfile.cards.iDontLikeItWhen')}</h4>
          </div>
          <div className="space-y-2">
            {overviewData.cards.row3.left.items.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-2 bg-background rounded-md border border-border/50 min-h-[60px]">
                <div className="text-3xl">{item.emoji}</div>
                <div className="text-sm flex-1">
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-muted p-4 rounded-lg min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-blue-500" />
            <h4 className="text-sm font-semibold text-gray-800">{t('clientProfile.cards.additionalInformation')}</h4>
          </div>
          <div className="space-y-2">
            {overviewData.cards.row3.right.items.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-2 bg-background rounded-md border border-border/50 min-h-[60px]">
                <div className="text-3xl">{item.emoji}</div>
                <div className="text-sm flex-1">
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


