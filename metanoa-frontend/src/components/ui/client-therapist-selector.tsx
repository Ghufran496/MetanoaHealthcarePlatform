import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { AsyncSelect } from "@/components/ui/async-select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { IUser } from "@/components/calendar/interfaces";

// Internal mock users data
const mockUsers: IUser[] = [
  {
    id: "1",
    name: "John Doe",
    picturePath: "/avatars/john.jpg",
  },
  {
    id: "2",
    name: "Sarah Wilson",
    picturePath: "/avatars/sarah.jpg",
  },
  {
    id: "3",
    name: "Emma Davis",
    picturePath: "/avatars/emma.jpg",
  },
  {
    id: "4",
    name: "Alex Thompson",
    picturePath: "/avatars/alex.jpg",
  },
  {
    id: "5",
    name: "Maria Garcia",
    picturePath: "/avatars/maria.jpg",
  },
  {
    id: "6",
    name: "David Lee",
    picturePath: "/avatars/david.jpg",
  },
  {
    id: "7",
    name: "Lisa Brown",
    picturePath: "/avatars/lisa.jpg",
  },
  {
    id: "8",
    name: "Mike Chen",
    picturePath: "/avatars/mike.jpg",
  },
];

interface ClientTherapistSelectorProps {
  selectedClient: IUser | null;
  selectedTherapist: IUser | null;
  onClientChange: (client: IUser | null) => void;
  onTherapistChange: (therapist: IUser | null) => void;
  disabled?: boolean;
}

export function ClientTherapistSelector({
  selectedClient,
  selectedTherapist,
  onClientChange,
  onTherapistChange,
  disabled = false
}: ClientTherapistSelectorProps) {
  const { t } = useTranslation();
  // Internal error state
  const [errors, setErrors] = useState<{ client?: string; therapist?: string }>({});

  // Internal validation function
  const validateSelection = () => {
    const newErrors: { client?: string; therapist?: string } = {};
    
    if (!selectedClient) {
      newErrors.client = t('calendar.validation.client_required');
    }
    
    if (!selectedTherapist) {
      newErrors.therapist = t('calendar.validation.therapist_required');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Client search function
  const searchClients = async (query: string): Promise<IUser[]> => {
    // Simulate API call with delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Filter users based on query (case-insensitive search)
    const filteredUsers = mockUsers.filter(user => 
      user.name.toLowerCase().includes(query.toLowerCase())
    );
    
    return filteredUsers;
  };

  // Therapist search function
  const searchTherapists = async (query: string): Promise<IUser[]> => {
    // Simulate API call with delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Filter users based on query (case-insensitive search)
    const filteredUsers = mockUsers.filter(user => 
      user.name.toLowerCase().includes(query.toLowerCase())
    );
    
    return filteredUsers;
  };

  // Handle client change with validation
  const handleClientChange = (client: IUser | null) => {
    onClientChange(client);
    // Clear error when user makes a selection
    if (client && errors.client) {
      setErrors(prev => ({ ...prev, client: undefined }));
    }
  };

  // Handle therapist change with validation
  const handleTherapistChange = (therapist: IUser | null) => {
    onTherapistChange(therapist);
    // Clear error when user makes a selection
    if (therapist && errors.therapist) {
      setErrors(prev => ({ ...prev, therapist: undefined }));
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {/* Client Section */}
      <div className="flex-1 min-w-[200px] space-y-2">
        <AsyncSelect<IUser>
          fetcher={searchClients}
          renderOption={(user) => (
            <div className="flex items-center gap-2 w-full">
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarImage src={user.picturePath || ""} />
                <AvatarFallback className="text-xs">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="font-medium text-sm">{user.name}</div>
              </div>
            </div>
          )}
          getOptionValue={(user) => user.id}
          getDisplayValue={(user) => (
            <div className="flex items-center gap-2 w-full">
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarImage src={user.picturePath || ""} />
                <AvatarFallback className="text-xs">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="font-medium text-sm">{user.name}</div>
              </div>
            </div>
          )}
          notFound={<div className="py-6 text-center text-sm">No clients found</div>}
                      label={`${t('calendar.form.labels.client')} *`}
          placeholder={t('calendar.form.placeholders.search_clients')}
          value={selectedClient}
          onChange={handleClientChange}
          width="w-full"
          error={!!errors.client}
          errorMessage={errors.client}
          disabled={disabled}
          closeOnSelect={true}
        />
      </div>
      
      {/* Therapist Section */}
      <div className="flex-1 min-w-[200px] space-y-2">
        <AsyncSelect<IUser>
          fetcher={searchTherapists}
          renderOption={(user) => (
            <div className="flex items-center gap-2 w-full">
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarImage src={user.picturePath || ""} />
                <AvatarFallback className="text-xs">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="font-medium text-sm">{user.name}</div>
              </div>
            </div>
          )}
          getOptionValue={(user) => user.id}
          getDisplayValue={(user) => (
            <div className="flex items-center gap-2 w-full">
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarImage src={user.picturePath || ""} />
                <AvatarFallback className="text-xs">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="font-medium text-sm">{user.name}</div>
              </div>
            </div>
          )}
          notFound={<div className="py-6 text-center text-sm">No therapists found</div>}
                      label={`${t('calendar.form.labels.therapist')} *`}
          placeholder={t('calendar.form.placeholders.search_therapists')}
          value={selectedTherapist}
          onChange={handleTherapistChange}
          width="w-full"
          error={!!errors.therapist}
          errorMessage={errors.therapist}
          disabled={disabled}
          closeOnSelect={true}
        />
      </div>
    </div>
  );
} 