"use client";

import React from "react";
import { ChevronDown, LoaderIcon, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tooltip, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/editor/lib/utils";
import Highlighter from "react-highlight-words";

type MultiSelectionProps = {
	value?: string[];
	options: {
		label: string;
		value: string;
	}[];
	onValueSelected: (selection?: string[]) => void;
	isLoading?: boolean;
	placeholder?: string;
};

export function MultiSelection({ onValueSelected, value, options, isLoading, placeholder = "Select options" }: MultiSelectionProps) {
	const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);

	const ids = React.useMemo(() => new Set(value?.filter(Boolean) || []), [value]);

	const data = React.useMemo(() => {
		if (!options) return [];
		return options.filter((item) => ids.has(item.value));
	}, [ids, options]);

	const handleClosePopover = React.useCallback(() => setIsPopoverOpen(false), []);
	const handleTogglePopover = React.useCallback(() => setIsPopoverOpen((prev) => !prev), []);

	const handleSelect = React.useCallback(
		(item: MultiSelectionProps["options"][number]) => {
			const isSelected = ids.has(item.value);
			const newList = isSelected
				? data.filter((d) => d.value !== item.value).map((d) => d.value)
				: [...data.map((d) => d.value), item.value];
			onValueSelected(newList);
		},
		[data, ids, onValueSelected]
	);

	const handleUnselect = React.useCallback(
		(item: MultiSelectionProps["options"][number]) => {
			const newList = data.filter((d) => d.value !== item.value);
			onValueSelected(newList.map((d) => d.value));
		},
		[data, onValueSelected]
	);

	return (
		<Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
			<SelectedProperty
				isLoading={isLoading}
				selected={data}
				handleUnselect={handleUnselect}
				handleTogglePopover={handleTogglePopover}
				placeholder={placeholder}
			/>
			<PopoverContent className="min-w-[var(--radix-popper-anchor-width)] p-0 max-h-[300px] overflow-hidden">
				<SimplePropertiesList
					onClose={handleClosePopover}
					onSelect={handleSelect}
					items={options || []}
					selectedValues={ids}
				/>
			</PopoverContent>
		</Popover>
	);
}

type SelectedPropertyProps = React.ComponentProps<"button"> & {
	selected?: MultiSelectionProps["options"];
	isLoading?: boolean;
	handleTogglePopover?: () => void;
	handleUnselect?: (item: MultiSelectionProps["options"][number]) => void;
	placeholder?: string;
};

function SelectedProperty({
	selected = [],
	isLoading,
	handleTogglePopover,
	handleUnselect,
	placeholder = "Select options",
	className,
	...props
}: SelectedPropertyProps) {
	return (
		<TooltipProvider>
			<PopoverTrigger asChild>
				<Button
					onClick={handleTogglePopover}
					disabled={isLoading}
					className={cn(
						"flex h-auto min-h-10 w-full items-start justify-between rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50",
						selected.length > 0 ? "items-start" : "items-center",
						className
					)}
					{...props}
				>
					{selected.length > 0 ? (
						<>
							<Tooltip delayDuration={100}>
								<TooltipTrigger asChild>
									<div className="flex flex-wrap gap-1 flex-1">
										{selected.map((item) => (
											<Badge
												key={item.value}
												variant="default"
												className="flex-shrink-0 rounded-sm text-[13.6px] font-medium capitalize hover:bg-primary"
											>
												{item.label}
												<span
													className="ml-1 rounded-full outline-none ring-offset-background active:ring-2 active:ring-ring active:ring-offset-2 cursor-pointer"
													onClick={(e) => {
														e.preventDefault();
														e.stopPropagation();
														handleUnselect?.(item);
													}}
												>
													<X className="h-3 w-3 text-destructive hover:text-destructive/50" />
												</span>
											</Badge>
										))}
									</div>
								</TooltipTrigger>
							</Tooltip>
							<ChevronDown className="ml-2 h-4 w-4 flex-shrink-0 text-muted-foreground" />
						</>
					) : (
						<>
							{isLoading ? (
								<div className="ml-2 mt-1 flex h-6 flex-1 items-center bg-transparent text-muted-foreground outline-none">
									<LoaderIcon className="animate-spin" />
								</div>
							) : (
								<>
									<span className="text-sm text-muted-foreground">{placeholder}</span>
									<ChevronDown className="h-4 w-4 opacity-50" />
								</>
							)}
						</>
					)}
				</Button>
			</PopoverTrigger>
		</TooltipProvider>
	);
}

type SimplePropertiesListProps = {
	items: MultiSelectionProps["options"][number][];
	selectedValues: Set<string>;
	onSelect?: (value: MultiSelectionProps["options"][number]) => void;
	onClose?: () => void;
};

function SimplePropertiesList({ items, selectedValues, onSelect }: SimplePropertiesListProps) {
	const [searchValue, setSearchValue] = React.useState("");

	const searchResults =
		searchValue.length > 0 ? items.filter((item) => item.label.toLowerCase().includes(searchValue.toLowerCase())) : [];

	const isEmpty =
		(searchValue.length > 0 && searchResults.length === 0) || (searchValue.length === 0 && items.length === 0);

	const getItemList = (item: MultiSelectionProps["options"][number]) => (
		<CommandItem
			className="cursor-pointer"
			key={item.value}
			onSelect={() => onSelect?.(item)}
		>
			<div className="flex items-center space-x-2 w-full">
				<div className={`w-4 h-4 border rounded flex items-center justify-center ${selectedValues.has(item.value)
						? 'bg-primary border-primary'
						: 'border-muted-foreground'
					}`}>
					{selectedValues.has(item.value) && (
						<svg className="w-3 h-3 text-primary-foreground" fill="currentColor" viewBox="0 0 20 20">
							<path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
						</svg>
					)}
				</div>
				<Highlighter
					highlightClassName="rounded-md bg-amber-300/70 px-1 py-0.5 text-foreground"
					searchWords={searchValue.trim().split(" ")}
					autoEscape
					textToHighlight={item.label}
				/>
			</div>
		</CommandItem>
	);

	return (
		<Command
			className="overflow-hidden flex flex-col"
			filter={(value, _) => {
				if (value.toLowerCase().includes(searchValue.toLowerCase())) return 1;
				return 0;
			}}
		>
			<CommandInput
				value={searchValue}
				onValueChange={setSearchValue}
				className="placeholder:Capitalize h-10 border-0 sticky top-0 z-10 bg-background"
				placeholder="Search..."
			/>
			<CommandList className="overflow-auto">
				<div className={cn("py-6 capitalize text-center hidden", isEmpty && "block")}>empty</div>
				<CommandGroup>{items?.map(getItemList)}</CommandGroup>
			</CommandList>
		</Command>
	);
}
