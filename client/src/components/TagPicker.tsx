/**
 * Step2: Priorities / NG条件 用タグ選択UI
 * 候補から選択 + フリー入力で追加
 */

import { useState, useRef, KeyboardEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import { TAGS_BY_CATEGORY, type TagCategory } from "@shared/tags";

export interface TagPickerProps {
  value: string[];
  onChange: (tags: string[]) => void;
  label: string;
  placeholder?: string;
  required?: boolean;
  dataTestId?: string;
}

export function TagPicker({
  value,
  onChange,
  label,
  placeholder = "タグを選択、または入力してEnter",
  required = false,
  dataTestId = "tag-picker",
}: TagPickerProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed || value.includes(trimmed)) return;
    onChange([...value, trimmed]);
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(inputValue);
      setInputValue("");
    }
  };

  const togglePredefinedTag = (label: string) => {
    if (value.includes(label)) {
      removeTag(label);
    } else {
      addTag(label);
    }
  };

  return (
    <div className="space-y-2" data-testid={dataTestId}>
      <div className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </div>

      <div className="flex flex-wrap gap-2 p-3 rounded-lg border bg-muted/30 min-h-[42px]">
        {value.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="cursor-pointer"
            onClick={() => removeTag(tag)}
          >
            {tag} ×
          </Badge>
        ))}
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (inputValue.trim()) addTag(inputValue);
            setInputValue("");
          }}
          placeholder={value.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[120px] border-0 bg-transparent shadow-none focus-visible:ring-0"
        />
      </div>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground">
            <Plus className="h-3 w-3 mr-1" />
            候補から選択
            {open ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3">
          <div className="space-y-4 p-3 rounded-lg border bg-muted/20">
            {(Object.keys(TAGS_BY_CATEGORY) as TagCategory[]).map((category) => {
              const tags = TAGS_BY_CATEGORY[category];
              if (!tags.length) return null;
              return (
                <div key={category} className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">{category}</div>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => {
                      const isSelected = value.includes(tag.label);
                      return (
                        <Badge
                          key={tag.value}
                          variant={isSelected ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => togglePredefinedTag(tag.label)}
                        >
                          {tag.label}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
