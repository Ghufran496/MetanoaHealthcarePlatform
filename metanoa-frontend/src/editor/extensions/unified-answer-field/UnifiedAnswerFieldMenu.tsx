import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const UnifiedAnswerFieldMenu = ({ node, updateAttributes, editor }: NodeViewProps) => {
  const isEditable = editor.isEditable;
  const fieldType = node.attrs.type || "shortAnswer";

  const handleTypeChange = (newType: 'shortAnswer' | 'longAnswer') => {
    updateAttributes({
      ...node.attrs,
      type: newType
    });
  };

  return (
    <NodeViewWrapper className="p-4 border rounded-lg bg-background">
      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium mb-2 block">
            Field Type
          </Label>
          <div className="flex space-x-2">
            <Button
              variant={fieldType === "shortAnswer" ? "default" : "outline"}
              size="sm"
              onClick={() => handleTypeChange("shortAnswer")}
              disabled={!isEditable}
            >
              Short Answer
            </Button>
            <Button
              variant={fieldType === "longAnswer" ? "default" : "outline"}
              size="sm"
              onClick={() => handleTypeChange("longAnswer")}
              disabled={!isEditable}
            >
              Long Answer
            </Button>
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium mb-2 block">
            Question Label
          </Label>
          <Input
            type="text"
            placeholder="Enter your question label..."
            value={node.attrs.label || ""}
            onChange={(e) => {
              updateAttributes({
                ...node.attrs,
                label: e.target.value
              });
            }}
            className="w-full"
            disabled={!isEditable}
          />
        </div>

        <div>
          <Label className="text-sm font-medium mb-2 block">
            {isEditable ? "Answer Placeholder" : "Answer"}
          </Label>
          {fieldType === "longAnswer" ? (
            <Textarea
              placeholder={isEditable ? "Enter your long answer placeholder..." : ""}
              value={isEditable ? (node.attrs.placeholder || "") : (node.attrs.value || "")}
              onChange={(e) => {
                updateAttributes({
                  ...node.attrs,
                  placeholder: isEditable ? e.target.value : node.attrs.placeholder,
                  value: isEditable ? node.attrs.value : e.target.value
                });
              }}
              className="w-full min-h-[100px]"
              disabled={!isEditable}
            />
          ) : (
            <Input
              type="text"
              placeholder={isEditable ? "Enter your short answer placeholder..." : ""}
              value={isEditable ? (node.attrs.placeholder || "") : (node.attrs.value || "")}
              onChange={(e) => {
                updateAttributes({
                  ...node.attrs,
                  placeholder: isEditable ? e.target.value : node.attrs.placeholder,
                  value: isEditable ? node.attrs.value : e.target.value
                });
              }}
              className="w-full"
              disabled={!isEditable}
            />
          )}
        </div>

        <div>
          <Label className="text-sm font-medium mb-2 block">
            Default Answer
          </Label>
          <Input
            type="text"
            placeholder="Enter default answer..."
            value={node.attrs.defaultAnswer || ""}
            onChange={(e) => {
              updateAttributes({
                ...node.attrs,
                defaultAnswer: e.target.value
              });
            }}
            className="w-full"
            disabled={!isEditable}
          />
        </div>

        <div>
          <Label className="text-sm font-medium mb-2 block">
            Character Limits
          </Label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Min Characters</Label>
              <Input
                type="number"
                placeholder="0"
                value={node.attrs.minCharacters || 0}
                onChange={(e) => {
                  updateAttributes({
                    ...node.attrs,
                    minCharacters: parseInt(e.target.value) || 0
                  });
                }}
                className="w-full"
                disabled={!isEditable}
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Max Characters</Label>
              <Input
                type="number"
                placeholder="0"
                value={node.attrs.maxCharacters || 0}
                onChange={(e) => {
                  updateAttributes({
                    ...node.attrs,
                    maxCharacters: parseInt(e.target.value) || 0
                  });
                }}
                className="w-full"
                disabled={!isEditable}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={`required-menu-${node.attrs.id}`}
              checked={node.attrs.required || false}
              onChange={(e) => {
                updateAttributes({
                  ...node.attrs,
                  required: e.target.checked
                });
              }}
              disabled={!isEditable}
            />
            <Label htmlFor={`required-menu-${node.attrs.id}`} className="text-sm">
              Required
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={`has-default-answer-menu-${node.attrs.id}`}
              checked={node.attrs.hasDefaultAnswer || false}
              onChange={(e) => {
                updateAttributes({
                  ...node.attrs,
                  hasDefaultAnswer: e.target.checked
                });
              }}
              disabled={!isEditable}
            />
            <Label htmlFor={`has-default-answer-menu-${node.attrs.id}`} className="text-sm">
              Has Default Answer
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={`has-min-characters-menu-${node.attrs.id}`}
              checked={node.attrs.hasMinCharacters || false}
              onChange={(e) => {
                updateAttributes({
                  ...node.attrs,
                  hasMinCharacters: e.target.checked
                });
              }}
              disabled={!isEditable}
            />
            <Label htmlFor={`has-min-characters-menu-${node.attrs.id}`} className="text-sm">
              Min Characters
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={`has-max-characters-menu-${node.attrs.id}`}
              checked={node.attrs.hasMaxCharacters || false}
              onChange={(e) => {
                updateAttributes({
                  ...node.attrs,
                  hasMaxCharacters: e.target.checked
                });
              }}
              disabled={!isEditable}
            />
            <Label htmlFor={`has-max-characters-menu-${node.attrs.id}`} className="text-sm">
              Max Characters
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={`hidden-menu-${node.attrs.id}`}
              checked={node.attrs.hidden || false}
              onChange={(e) => {
                updateAttributes({
                  ...node.attrs,
                  hidden: e.target.checked
                });
              }}
              disabled={!isEditable}
            />
            <Label htmlFor={`hidden-menu-${node.attrs.id}`} className="text-sm">
              Hidden
            </Label>
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
}; 