import React from 'react';
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface SignatureCardProps {
  userName: string;           // Name to display in cursive
  isSigned: boolean;          // Current signed status
  onSignedChange: (signed: boolean) => void;  // Switch change handler
  message?: string;           // Optional custom message
  className?: string;         // Optional styling overrides
  readOnly?: boolean;         // Whether the signature is read-only
}

export function SignatureCard({
  userName,
  isSigned,
  onSignedChange,
  message = "By signing this document, I agree that such signature will be as valid as handwritten signatures to the extent allowed by local law.",
  className = "",
  readOnly = false
}: SignatureCardProps) {
  return (
    <div className={`bg-gray-100 rounded-lg border border-gray-300 p-4 space-y-4 ${readOnly ? 'opacity-75' : ''} ${className}`}>
      {/* Switch positioned at top right of the card - only show if not readOnly */}
      {!readOnly && (
        <div className="flex items-center justify-end space-x-2">
          <Label htmlFor="signature-toggle" className="text-sm font-medium text-gray-700">
            Sign
          </Label>
          <Switch
            id="signature-toggle"
            checked={isSigned}
            onCheckedChange={onSignedChange}
          />
        </div>
      )}

      {/* Read-only indicator */}
      {readOnly && isSigned && (
        <div className="flex items-center justify-end space-x-2">
          <span className="text-sm text-green-700 font-medium">Signed</span>
        </div>
      )}

      {/* Signature Line with Cursive Name */}
      <div className="relative">
        {/* Horizontal line */}
        <div className="w-full h-px bg-gray-400"></div>
        
        {/* Cursive name overlay - positioned to sit on the line */}
        <div className="absolute inset-0 flex items-end justify-center">
          <span className={`bg-gray-100 px-3 text-5xl font-cursive capitalize -mb-2 transition-colors duration-200 ${
            isSigned ? 'text-gray-800' : 'text-gray-400'
          }`}>
            {userName}
          </span>
        </div>
      </div>

      {/* Legal Message - Center Aligned */}
      <div className="text-xs text-gray-600 leading-relaxed text-center">
        {message}
      </div>
    </div>
  );
}
