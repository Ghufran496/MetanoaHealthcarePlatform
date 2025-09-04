import React, { useState } from 'react'
import {
  CheckSquare,
  Code,
  Heading1,
  Heading2,
  Heading3,
  ImageIcon,
  List,
  ListOrdered,
  Text,
  TextQuote,
  Search,
  Plus,
  Type,
  FileText,
  Square,
  ChevronDown,
  Layers,
  Tag,
  Youtube,
  Twitter,
} from "lucide-react"
import {
  EditorDialog,
  EditorDialogContent,
  EditorDialogDescription,
  EditorDialogTitle,
} from "@/components/ui/editor-dialog"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface FormElement {
  title: string
  description: string
  icon: React.ReactNode
  searchTerms: string[]
  command: string
  category: 'basic' | 'structure' | 'media' | 'form' | 'formatting'
  requiresInput?: boolean
  inputPlaceholder?: string
  inputValidation?: (value: string) => boolean
  inputErrorMessage?: string
}

const formElements: FormElement[] = [
  {
    title: "Text",
    description: "Just start typing with plain text.",
    searchTerms: ["p", "paragraph", "text"],
    icon: <Text size={18} />,
    command: "paragraph",
    category: 'basic'
  },
  {
    title: "Short Answer",
    description: "Add a short answer question field.",
    searchTerms: ["input", "text", "short", "answer", "question", "form", "field"],
    icon: <Type size={18} />,
    command: "shortAnswer",
    category: 'form'
  },
  {
    title: "Long Answer",
    description: "Add a long answer question field with textarea.",
    searchTerms: ["textarea", "long", "answer", "paragraph", "essay", "form", "field"],
    icon: <FileText size={18} />,
    command: "longAnswer",
    category: 'form'
  },
  {
    title: "Multiple Choice",
    description: "Add a multiple choice question with radio buttons.",
    searchTerms: ["radio", "multiple", "choice", "select", "option", "form", "field"],
    icon: <Square size={18} />,
    command: "multipleChoice",
    category: 'form'
  },
  {
    title: "Checkboxes",
    description: "Add checkboxes for multiple selections.",
    searchTerms: ["checkbox", "check", "multiple", "select", "option", "form", "field"],
    icon: <CheckSquare size={18} />,
    command: "checkboxes",
    category: 'form'
  },
  {
    title: "Dropdown",
    description: "Add a dropdown selection field.",
    searchTerms: ["dropdown", "select", "option", "list", "form", "field"],
    icon: <ChevronDown size={18} />,
    command: "dropdown",
    category: 'form'
  },
  {
    title: "Multi-Select",
    description: "Add a multi-select dropdown field.",
    searchTerms: ["multi", "select", "multiple", "dropdown", "option", "form", "field"],
    icon: <Layers size={18} />,
    command: "multiSelect",
    category: 'form'
  },
  {
    title: "Label",
    description: "Add a text label or heading.",
    searchTerms: ["label", "text", "heading", "title", "description"],
    icon: <Tag size={18} />,
    command: "labelElement",
    category: 'form'
  },
  {
    title: "Heading 1",
    description: "Big section heading.",
    searchTerms: ["title", "big", "large", "h1"],
    icon: <Heading1 size={18} />,
    command: "heading1",
    category: 'structure'
  },
  {
    title: "Heading 2",
    description: "Medium section heading.",
    searchTerms: ["subtitle", "medium", "h2"],
    icon: <Heading2 size={18} />,
    command: "heading2",
    category: 'structure'
  },
  {
    title: "Heading 3",
    description: "Small section heading.",
    searchTerms: ["subtitle", "small", "h3"],
    icon: <Heading3 size={18} />,
    command: "heading3",
    category: 'structure'
  },
  {
    title: "Bullet List",
    description: "Create a simple bullet list.",
    searchTerms: ["unordered", "point", "list"],
    icon: <List size={18} />,
    command: "bulletList",
    category: 'structure'
  },
  {
    title: "Numbered List",
    description: "Create a list with numbering.",
    searchTerms: ["ordered", "numbered", "list"],
    icon: <ListOrdered size={18} />,
    command: "orderedList",
    category: 'structure'
  },
  {
    title: "Quote",
    description: "Capture a quote.",
    searchTerms: ["blockquote", "quote"],
    icon: <TextQuote size={18} />,
    command: "quote",
    category: 'basic'
  },
  {
    title: "Code",
    description: "Capture a code snippet.",
    searchTerms: ["codeblock", "code"],
    icon: <Code size={18} />,
    command: "codeBlock",
    category: 'basic'
  },
  {
    title: "Image",
    description: "Upload an image from your computer.",
    searchTerms: ["photo", "picture", "media", "image"],
    icon: <ImageIcon size={18} />,
    command: "image",
    category: 'media'
  },
  {
    title: "YouTube",
    description: "Embed a YouTube video.",
    searchTerms: ["video", "youtube", "embed", "media"],
    icon: <Youtube size={18} />,
    command: "youtube",
    category: 'media',
    requiresInput: true,
    inputPlaceholder: "Enter YouTube video URL (e.g., https://youtube.com/watch?v=...)",
    inputValidation: (value: string) => {
      const ytregex = new RegExp(
        /^((?:https?:)?\/\/)?((?:www|m)\.)?((?:youtube\.com|youtu.be))(\/(?:[\w\-]+\?v=|embed\/|v\/)?)([\w\-]+)(\S+)?$/
      );
      return ytregex.test(value);
    },
    inputErrorMessage: "Please enter a valid YouTube video URL"
  },
  {
    title: "Twitter",
    description: "Embed a Twitter/X post.",
    searchTerms: ["tweet", "twitter", "x", "social", "post"],
    icon: <Twitter size={18} />,
    command: "twitter",
    category: 'media',
    requiresInput: true,
    inputPlaceholder: "Enter Twitter/X post URL (e.g., https://x.com/username/status/...)",
    inputValidation: (value: string) => {
      const tweetRegex = new RegExp(/^https?:\/\/(www\.)?x\.com\/([a-zA-Z0-9_]{1,15})(\/status\/(\d+))?(\/\S*)?$/);
      return tweetRegex.test(value);
    },
    inputErrorMessage: "Please enter a valid Twitter/X post URL"
  },
]

interface FormElementModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onInsertElement: (element: FormElement) => void
}

export function FormElementModal({ open, onOpenChange, onInsertElement }: FormElementModalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedElement, setSelectedElement] = useState<FormElement | null>(null)
  const [inputValue, setInputValue] = useState('')
  const [inputError, setInputError] = useState('')

  const filteredElements = formElements.filter(element =>
    element.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    element.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    element.searchTerms.some(term => term.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const handleInsert = () => {
    if (selectedElement) {
      if (selectedElement.requiresInput) {
        if (!inputValue.trim()) {
          setInputError('This field is required')
          return
        }
        if (selectedElement.inputValidation && !selectedElement.inputValidation(inputValue)) {
          setInputError(selectedElement.inputErrorMessage || 'Invalid input')
          return
        }

        // Create element with input data
        const elementWithInput = {
          ...selectedElement,
          inputData: inputValue
        }
        onInsertElement(elementWithInput)
      } else {
        onInsertElement(selectedElement)
      }
      onOpenChange(false)
      setSelectedElement(null)
      setSearchQuery('')
      setInputValue('')
      setInputError('')
    }
  }

  const handleElementSelect = (element: FormElement) => {
    setSelectedElement(element)
    setInputValue('')
    setInputError('')
  }

  const categories = {
    form: filteredElements.filter(el => el.category === 'form'),
    basic: filteredElements.filter(el => el.category === 'basic'),
    structure: filteredElements.filter(el => el.category === 'structure'),
    media: filteredElements.filter(el => el.category === 'media'),
    formatting: filteredElements.filter(el => el.category === 'formatting')
  }

  return (
    <EditorDialog open={open} onOpenChange={onOpenChange}>
      <EditorDialogContent className="overflow-hidden p-0 md:h-[500px] md:max-w-[900px]">
        <EditorDialogTitle className="sr-only">Insert Form Element</EditorDialogTitle>
        <EditorDialogDescription className="sr-only">
          Choose a form element to insert into your form.
        </EditorDialogDescription>
        <SidebarProvider>
          <div className="flex h-[500px]">
            <Sidebar collapsible="none" className="flex h-full overflow-hidden border-r">
              <SidebarContent className="flex flex-col h-full">
                <div className="p-4 border-b shrink-0">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search elements..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto pr-1">
                  {Object.entries(categories).map(([categoryName, elements]) => (
                    elements.length > 0 && (
                      <SidebarGroup key={categoryName}>
                        <div className="px-4 py-2">
                          <h3 className="text-sm font-medium text-muted-foreground capitalize">
                            {categoryName === 'form' ? 'Form Controls' :
                              categoryName === 'formatting' ? 'Text Formatting' : categoryName}
                          </h3>
                        </div>
                        <SidebarGroupContent>
                          <SidebarMenu>
                            {elements.map((element) => (
                              <SidebarMenuItem key={element.title}>
                                <SidebarMenuButton
                                  asChild
                                  isActive={selectedElement?.title === element.title}
                                  onClick={() => handleElementSelect(element)}
                                >
                                  <div className="cursor-pointer flex items-center gap-2">
                                    {element.icon}
                                    <span>{element.title}</span>
                                  </div>
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            ))}
                          </SidebarMenu>
                        </SidebarGroupContent>
                      </SidebarGroup>
                    )
                  ))}
                </div>
              </SidebarContent>
            </Sidebar>

            {/* Main Content */}
            <main className="flex flex-1 flex-col overflow-hidden">
              <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
                <h2 className="text-lg font-semibold">Insert Form Element</h2>
              </header>
              <div className="flex-1 p-6 overflow-y-auto">
                {selectedElement ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg border bg-muted/50 flex items-center justify-center">
                        {selectedElement.icon}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold">{selectedElement.title}</h3>
                        <p className="text-muted-foreground">{selectedElement.description}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h4 className="font-medium">Category</h4>
                      <Badge variant="secondary" className="capitalize">
                        {selectedElement.category === 'form' ? 'Form Controls' :
                          selectedElement.category === 'formatting' ? 'Text Formatting' : selectedElement.category}
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      <h4 className="font-medium">Search Terms</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedElement.searchTerms.map((term) => (
                          <Badge key={term} variant="outline" className="text-xs">
                            {term}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {selectedElement.requiresInput && (
                      <div className="space-y-3">
                        <h4 className="font-medium">URL</h4>
                        <div className="space-y-2">
                          <Input
                            placeholder={selectedElement.inputPlaceholder}
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            className={inputError ? "border-red-500" : ""}
                          />
                          {inputError && (
                            <p className="text-sm text-red-500">{inputError}</p>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="pt-4">
                      <Button onClick={handleInsert} className="w-full gap-2">
                        <Plus className="h-4 w-4" />
                        Insert {selectedElement.title}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                      <Plus className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Select an Element</h3>
                    <p className="text-muted-foreground max-w-sm">
                      Choose a form element from the left sidebar to see its details and insert it into your form.
                    </p>
                  </div>
                )}
              </div>
            </main>
          </div>
        </SidebarProvider>
      </EditorDialogContent>
    </EditorDialog>
  )
}
