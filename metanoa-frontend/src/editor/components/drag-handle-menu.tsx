import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Editor } from '@tiptap/core';
import {
  Trash2,
  Copy,
  // EyeOff, 
  // Settings, 
  // ChevronDown,
} from 'lucide-react';

export interface DragHandleMenuProps {
  editor: Editor;
  node: any;
  updateAttributes: (attrs: any) => void;
  getPos: () => number;
  children?: React.ReactNode; // Component-specific menu items
  isOpen: boolean;
  onClose: () => void;
  position: { x: number; y: number };
}

export interface CommonMenuAction {
  icon: React.ComponentType<any>;
  label: string;
  shortcut?: string;
  onClick: () => void;
  className?: string;
}

export const DragHandleMenu: React.FC<DragHandleMenuProps> = ({
  editor,
  node,
  // updateAttributes,
  getPos,
  children,
  isOpen,
  onClose,
  position
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  // Simplified menu actions - only Delete and Duplicate
  const commonActions: CommonMenuAction[] = [
    {
      icon: Trash2,
      label: 'table.actions.delete',
      shortcut: 'Del',
      onClick: () => {
        const pos = getPos();
        editor.commands.deleteRange({ from: pos, to: pos + node.nodeSize });
        onClose();
      },
      className: 'text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20'
    },
    {
      icon: Copy,
      label: 'table.actions.duplicate',
      shortcut: '⌘ D',
      onClick: () => {
        const pos = getPos();
        editor.commands.insertContentAt(pos + node.nodeSize, node.toJSON());
        onClose();
      }
    }
    // COMMENTED OUT: Removed Hide and Add conditional logic options
    /*
    {
      icon: EyeOff,
      label: 'Hide',
      shortcut: '⌘ ↑ H',
      onClick: () => {
        // For now, we'll add a hidden attribute
        updateAttributes({ hidden: !node.attrs.hidden });
        onClose();
      }
    },
    {
      icon: Settings,
      label: 'Add conditional logic',
      shortcut: '⌘ ↑ L',
      onClick: () => {
        // Placeholder for conditional logic

        onClose();
      }
    }
    */
  ];

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-2"
      style={{
        left: Math.min(position.x, window.innerWidth - 320 - 16), // Ensure menu doesn't go off screen
        top: Math.min(position.y, window.innerHeight - 400), // Adjust for menu height
        maxHeight: '80vh',
        overflowY: 'auto'
      }}
    >
      {/* Component-specific section */}
      {children && (
        <>
          {children}
          <div className="border-t border-gray-200 dark:border-gray-700 my-2" />
        </>
      )}

      {/* COMMENTED OUT: Turn into section removed
      <div className="px-3 py-2">
        <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-300 mb-2">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            <span>Turn into</span>
          </div>
          <div className="flex items-center gap-1 text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
            <span>Short answer</span>
            <ChevronDown className="w-3 h-3" />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 my-2" />
      */}

      {/* Common actions - only Delete and Duplicate */}
      <div className="px-1">
        {commonActions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${action.className || 'text-gray-700 dark:text-gray-300'}`}
          >
            <div className="flex items-center gap-3">
              <action.icon className="w-4 h-4" />
                             <span>{t(action.label)}</span>
            </div>
            {action.shortcut && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {action.shortcut}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

// Hook to manage drag handle menu state
export const useDragHandleMenu = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

  const openMenu = (position: { x: number; y: number }) => {
    setMenuPosition(position);
    setIsMenuOpen(true);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return {
    isMenuOpen,
    menuPosition,
    openMenu,
    closeMenu
  };
}; 
