import React, { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MultiSelection } from '@/components/ui/multi-selection'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format } from 'date-fns'
import { TwitterTweetEmbed } from 'react-twitter-embed'
import { Loader2, CalendarIcon } from 'lucide-react'

interface FormRendererProps {
  formDefinition: any
  formData: Record<string, any>
  errors: Record<string, string>
  onChange: (fieldId: string, value: any, meta: { label: string; type: string }) => void
  readOnly?: boolean
}


export function FormRenderer({ formDefinition, formData, errors, onChange, readOnly = false }: FormRendererProps) {
  const [loadingTweets, setLoadingTweets] = useState<Record<string, boolean>>({})
  const [loadingVideos, setLoadingVideos] = useState<Record<string, boolean>>({})
  const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>({})
  const renderFormElement = (element: any, index: number): React.ReactNode => {
    if (!element || !element.type) return null

    const key = element.id || `element-${index}`

    switch (element.type) {
      case 'unifiedAnswerField':
        return renderUnifiedAnswerField(element, key)
      case 'unifiedFormField':
        return renderUnifiedFormField(element, key)
      case 'datePicker':
        return renderDatePicker(element, key)
      case 'labelElement':
        return renderLabelElement(element, key)
      case 'heading':
        return renderHeading(element, key)
      case 'paragraph':
        return renderParagraph(element, key)
      case 'bulletList':
      case 'orderedList':
        return renderList(element, key)
      case 'taskList':
        return renderTaskList(element, key)
      case 'image':
        return renderImage(element, key)
      case 'codeBlock':
        return renderCodeBlock(element, key)
      case 'blockquote':
        return renderBlockquote(element, key)
      case 'horizontalRule':
        return renderHorizontalRule(element)
      case 'youtube':
        return renderYoutube(element, key)
      case 'twitter':
        return renderTwitter(element, key)
      case 'mathematics':
        return renderMathematics(element, key)
      default:
        return null
    }
  }

  const renderUnifiedFormField = (element: any, key: string) => {
    const { type, label, options, required, placeholder, allowOther, otherValue } = element.attrs || {}

    // Normalize type to handle both hyphenated and camelCase formats
    const normalizedType = type === 'multi-select' ? 'multiSelect' :
      type === 'multiple-choice' ? 'multipleChoice' :
        type

    const value = formData[key]?.value || (normalizedType === 'checkboxes' || normalizedType === 'multiSelect' ? [] : '')
    const error = errors[key]
    const isReadOnly = readOnly

    // Filter out empty options and provide fallback
    const validOptions = options?.filter((option: string) => option && option.trim() !== '') || []

    // If no valid options exist, show a message
    if (validOptions.length === 0) {
      return (
        <div key={key} className="mb-6">
          <Label className="text-sm font-medium mb-3 block">
            {label || 'Form Field'}
            {required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <div className="p-3 border border-dashed border-gray-300 rounded-md bg-gray-50 text-gray-500 text-sm">
            No options available. Please add options in the form builder.
          </div>
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )
    }

    switch (normalizedType) {
      case 'checkboxes':
        const handleCheckboxChange = (option: string, checked: boolean) => {
          let newValue = [...(Array.isArray(value) ? value : [])]
          if (checked) {
            if (!newValue.includes(option)) {
              newValue.push(option)
            }
          } else {
            newValue = newValue.filter(v => v !== option)
          }
          onChange(key, newValue, { label: label || 'Checkboxes', type: 'checkboxes' })
        }

        return (
          <div key={key} className="mb-6">
            <Label className="text-sm font-medium mb-3 block">
              {label || 'Checkboxes'}
              {required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <div className={error ? 'border border-red-500 rounded p-2' : ''}>
              {validOptions.map((option: string, index: number) => (
                <div key={`${key}-option-${index}`} className="flex items-center space-x-2 mb-2">
                  <Checkbox
                    id={`${key}-${index}`}
                    checked={Array.isArray(value) && value.includes(option)}
                    onCheckedChange={isReadOnly ? undefined : (checked) => handleCheckboxChange(option, !!checked)}
                    disabled={isReadOnly}
                  />
                  <Label htmlFor={`${key}-${index}`} className="text-sm font-normal cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
              {allowOther && (
                <div className="flex items-center space-x-2 mb-2">
                  <Checkbox
                    id={`${key}-other`}
                    checked={!!otherValue}
                    onCheckedChange={isReadOnly ? undefined : (checked) => {
                      if (!checked) {
                        onChange(key, { ...value, otherValue: '' }, { label: label || 'Checkboxes', type: 'checkboxes' })
                      }
                    }}
                    disabled={isReadOnly}
                  />
                  <Label htmlFor={`${key}-other`} className="text-sm font-normal cursor-pointer">
                    Other:
                  </Label>
                  <Input
                    type="text"
                    value={otherValue || ''}
                    onChange={isReadOnly ? undefined : (e) => onChange(key, { ...value, otherValue: e.target.value }, { label: label || 'Checkboxes', type: 'checkboxes' })}
                    placeholder="Please specify..."
                    className={`flex-1 ${isReadOnly ? 'opacity-60 cursor-not-allowed bg-muted/50' : ''}`}
                    disabled={isReadOnly}
                  />
                </div>
              )}
            </div>
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>
        )

      case 'dropdown':
        return (
          <div key={key} className="mb-6">
            <Label htmlFor={key} className="text-sm font-medium mb-2 block">
              {label || 'Dropdown'}
              {required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Select
              value={value || ''}
              onValueChange={isReadOnly ? undefined : (selectedValue) => onChange(key, selectedValue, { label: label || 'Dropdown', type: 'dropdown' })}
              disabled={isReadOnly}
            >
              <SelectTrigger className={`${error ? 'border-red-500' : ''} ${isReadOnly ? 'opacity-60 cursor-not-allowed bg-muted/50' : ''}`}>
                <SelectValue placeholder={placeholder || 'Select an option'} />
              </SelectTrigger>
              <SelectContent>
                {validOptions.map((option: string, index: number) => (
                  <SelectItem key={index} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>
        )

      case 'multiSelect':
        const handleMultiSelectChange = (selectedValues?: string[]) => {
          onChange(key, selectedValues || [], { label: label || 'Multi-Select', type: 'multiSelect' })
        }

        const multiSelectOptions = validOptions.map((option: string) => ({
          label: option,
          value: option
        }))

        return (
          <div key={key} className="mb-6">
            <Label className="text-sm font-medium mb-2 block">
              {label || 'Multi-Select'}
              {required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <div className={`${error ? 'border border-red-500 rounded p-2' : ''} ${isReadOnly ? 'opacity-60' : ''}`}>
              <MultiSelection
                value={Array.isArray(value) ? value : []}
                options={multiSelectOptions}
                onValueSelected={isReadOnly ? () => {} : handleMultiSelectChange}
                isLoading={false}
              />
            </div>
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>
        )

      case 'multipleChoice':
        return (
          <div key={key} className="mb-6">
            <Label className="text-sm font-medium mb-3 block">
              {label || 'Multiple Choice'}
              {required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <ToggleGroup
              type="single"
              value={value || ''}
              onValueChange={isReadOnly ? undefined : (selectedValue) => onChange(key, selectedValue, { label: label || 'Multiple Choice', type: 'multipleChoice' })}
              variant="outline"
              className={`w-fit ${error ? 'border border-red-500 rounded p-2' : ''} ${isReadOnly ? 'opacity-60' : ''}`}
            >
              {validOptions.map((option: string, index: number) => (
                <ToggleGroupItem 
                  key={`${key}-option-${index}`} 
                  value={option} 
                  className="!flex-none h-8 px-3 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                >
                  {option}
                </ToggleGroupItem>
              ))}
              {allowOther && (
                <ToggleGroupItem 
                  key={`${key}-other`} 
                  value="__other__" 
                  className="!flex-none h-8 px-3 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                >
                  Other:
                </ToggleGroupItem>
              )}
            </ToggleGroup>
            {allowOther && (
              <div className="flex items-center space-x-2 mt-2">
                <Input
                  type="text"
                  value={otherValue || ''}
                  onChange={(e) => onChange(key, { value: '__other__', otherValue: e.target.value }, { label: label || 'Multiple Choice', type: 'multipleChoice' })}
                  placeholder="Please specify..."
                  className="flex-1"
                />
              </div>
            )}
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>
        )

      default:
        return (
          <div key={key} className="mb-6">
            <Label className="text-sm font-medium mb-3 block">
              {label || 'Unknown Field Type'}
              {required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <div className="p-3 border border-dashed border-gray-300 rounded-md bg-gray-50 text-gray-500 text-sm">
              Unknown field type: {type}
            </div>
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>
        )
    }
  }

  const renderUnifiedAnswerField = (element: any, key: string) => {
    const { type, label, placeholder, required } = element.attrs || {}
    const value = formData[key]?.value || ''
    const error = errors[key]
    const isLongAnswer = type === 'longAnswer'
    const isReadOnly = readOnly

    return (
      <div key={key} className="mb-6">
        <Label htmlFor={key} className="text-sm font-medium mb-2 block">
          {label || (isLongAnswer ? 'Long Answer' : 'Short Answer')}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
        {isLongAnswer ? (
          <Textarea
            id={key}
            value={value}
            onChange={isReadOnly ? undefined : (e) => onChange(key, e.target.value, { label: label || 'Long Answer', type: 'longAnswer' })}
            placeholder={placeholder}
            rows={4}
            className={`${error ? 'border-red-500' : 'w-full min-h-16 p-3 border border-input rounded-md bg-background text-foreground resize-none'} ${isReadOnly ? 'opacity-60 cursor-not-allowed bg-muted/50' : ''}`}
            disabled={isReadOnly}
          />
        ) : (
          <Input
            id={key}
            type="text"
            value={value}
            onChange={isReadOnly ? undefined : (e) => onChange(key, e.target.value, { label: label || 'Short Answer', type: 'shortAnswer' })}
            placeholder={placeholder}
            className={`${error ? 'border-red-500' : 'p-2'} ${isReadOnly ? 'opacity-60 cursor-not-allowed bg-muted/50' : ''}`}
            disabled={isReadOnly}
          />
        )}
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      </div>
    )
  }

  const renderDatePicker = (element: any, key: string) => {
    const { label, placeholder, required, dateFormat, minDate, maxDate } = element.attrs || {}
    const value = formData[key]?.value || ''
    const error = errors[key]
    const isReadOnly = readOnly

    // Helper function to format date for display
    const formatDisplayDate = (dateValue: string, formatStr: string = "MMM d, yyyy"): string => {
      if (!dateValue) return ""
      try {
        const date = new Date(dateValue)
        return format(date, formatStr)
      } catch (error) {
        console.warn('Error formatting date:', error)
        return ""
      }
    }

    // Helper function to parse date value
    const parseDate = (dateValue: string): Date | undefined => {
      if (!dateValue) return undefined
      try {
        return new Date(dateValue)
      } catch (error) {
        console.warn('Error parsing date:', error)
        return undefined
      }
    }

    // Handle date selection
    const handleDateSelect = (date: Date | undefined) => {
      if (isReadOnly) return
      const dateValue = date ? date.toISOString() : ""
      onChange(key, dateValue, { label: label || 'Date Picker', type: 'datePicker' })
    }

    // Get disabled dates based on min/max date constraints
    const getDisabledDates = () => {
      const minDateObj = minDate ? parseDate(minDate) : undefined
      const maxDateObj = maxDate ? parseDate(maxDate) : undefined
      
      return (date: Date) => {
        if (minDateObj && date < minDateObj) return true
        if (maxDateObj && date > maxDateObj) return true
        return false
      }
    }

    const selectedDate = parseDate(value)
    const displayValue = value ? formatDisplayDate(value, dateFormat || "MMM d, yyyy") : ""

    return (
      <div key={key} className="mb-6">
        <Label htmlFor={key} className="text-sm font-medium mb-2 block">
          {label || 'Date Picker'}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={`w-full justify-start text-left font-normal ${error ? 'border-red-500' : ''} ${!selectedDate && 'text-muted-foreground'} ${isReadOnly ? 'opacity-60 cursor-not-allowed bg-muted/50' : ''}`}
              disabled={isReadOnly}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? (
                displayValue
              ) : (
                <span>{placeholder || 'Pick a date'}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              disabled={getDisabledDates()}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      </div>
    )
  }

  const renderLabelElement = (element: any, key: string) => {
    const { text, size, color, alignment } = element.attrs || {}

    const sizeClasses = {
      'small': 'text-sm',
      'medium': 'text-base',
      'large': 'text-lg',
      'xl': 'text-xl'
    }

    const colorClasses = {
      'default': 'text-foreground',
      'muted': 'text-muted-foreground',
      'primary': 'text-primary',
      'secondary': 'text-secondary',
      'destructive': 'text-destructive'
    }

    const alignmentClasses = {
      'left': 'text-left',
      'center': 'text-center',
      'right': 'text-right'
    }

    return (
      <div key={key} className="mb-6">
        <div className={`
          ${sizeClasses[size as keyof typeof sizeClasses] || 'text-base'}
          ${colorClasses[color as keyof typeof colorClasses] || 'text-foreground'}
          ${alignmentClasses[alignment as keyof typeof alignmentClasses] || 'text-left'}
          font-medium
        `}>
          {text}
        </div>
      </div>
    )
  }

  const renderHeading = (element: any, key: string) => {
    const level = Math.min(Math.max(element.attrs?.level || 1, 1), 6)

    const classNames: Record<number, string> = {
      1: 'text-3xl font-bold mb-4',
      2: 'text-2xl font-semibold mb-3',
      3: 'text-xl font-semibold mb-3',
      4: 'text-lg font-semibold mb-2',
      5: 'text-base font-semibold mb-2',
      6: 'text-sm font-semibold mb-2'
    }

    const className = classNames[level] || 'text-base font-semibold mb-2'

    return React.createElement(
      `h${level}`,
      { key, className },
      renderInlineContent(element.content)
    )
  }

  const renderParagraph = (element: any, key: string) => {
    return (
      <p key={key} className="mb-4 text-foreground">
        {renderInlineContent(element.content)}
      </p>
    )
  }

  const renderList = (element: any, key: string) => {
    const isOrdered = element.type === 'orderedList'
    const ListTag = isOrdered ? 'ol' : 'ul'
    const listClassName = isOrdered ? 'list-decimal list-inside mb-4 space-y-1' : 'list-disc list-inside mb-4 space-y-1'

    return (
      <ListTag key={key} className={listClassName}>
        {element.content?.map((item: any, index: number) => (
          <li key={`${key}-item-${index}`} className="text-foreground">
            {renderInlineContent(item.content)}
          </li>
        ))}
      </ListTag>
    )
  }

  const renderImage = (element: any, key: string) => {
    const { src, alt, title } = element.attrs || {}

    if (!src) return null

    const isLoading = loadingImages[key] !== false

    // Set up timeout to hide loading state if image doesn't load within 5 seconds
    React.useEffect(() => {
      if (isLoading) {
        const timeout = setTimeout(() => {
          setLoadingImages(prev => ({ ...prev, [key]: false }))
        }, 5000)

        return () => clearTimeout(timeout)
      }
    }, [key, isLoading])

    return (
      <div key={key} className="mb-4">
        {isLoading && (
          <div className="border border-muted rounded-lg p-6 bg-muted/50 flex items-center justify-center">
            <div className="text-center space-y-2">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading image...</p>
            </div>
          </div>
        )}
        <div className={isLoading ? 'hidden' : ''}>
          <img
            src={src}
            alt={alt || ''}
            title={title || ''}
            className="max-w-full h-auto rounded-lg border border-muted"
            onLoad={() => {
              setLoadingImages(prev => ({ ...prev, [key]: false }))
            }}
            onError={() => {
              setLoadingImages(prev => ({ ...prev, [key]: false }))
            }}
          />
        </div>
      </div>
    )
  }

  const renderCodeBlock = (element: any, key: string) => {
    const code = extractTextContent(element.content)

    return (
      <div key={key} className="mb-4">
        <pre className="rounded-md bg-muted text-muted-foreground border p-4 font-mono font-medium overflow-x-auto">
          <code>{code}</code>
        </pre>
      </div>
    )
  }

  const renderBlockquote = (element: any, key: string) => {
    return (
      <div key={key} className="mb-4">
        <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
          {renderInlineContent(element.content)}
        </blockquote>
      </div>
    )
  }

  const renderHorizontalRule = (key: string) => {
    return (
      <div key={key} className="mb-4">
        <hr className="border-t border-muted-foreground" />
      </div>
    )
  }

  const renderYoutube = (element: any, key: string) => {
    const { src } = element.attrs || {}

    if (!src) return null

    // Extract video ID from YouTube URL
    const videoId = src.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1]

    if (!videoId) return null

    const isLoading = loadingVideos[key] !== false

    // Set up timeout to hide loading state if video doesn't load within 8 seconds
    React.useEffect(() => {
      if (isLoading) {
        const timeout = setTimeout(() => {
          setLoadingVideos(prev => ({ ...prev, [key]: false }))
        }, 8000)

        return () => clearTimeout(timeout)
      }
    }, [key, isLoading])

    return (
      <div key={key} className="mb-4">
        {isLoading && (
          <div className="border border-muted rounded-lg p-6 bg-muted/50 flex items-center justify-center">
            <div className="text-center space-y-2">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading YouTube video...</p>
            </div>
          </div>
        )}
        <div className={isLoading ? 'hidden' : ''}>
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              title="YouTube video"
              className="absolute top-0 left-0 w-full h-full rounded-lg"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ borderRadius: '0px', border: 'none' }}
              onLoad={() => {
                setLoadingVideos(prev => ({ ...prev, [key]: false }))
              }}
            />
          </div>
        </div>
      </div>
    )
  }

  const renderTwitter = (element: any, key: string) => {
    const { src } = element.attrs || {}

    if (!src) return null

    // Extract tweet ID from Twitter/X URL
    const tweetIdMatch = src.match(/status\/(\d+)/)
    const tweetId = tweetIdMatch ? tweetIdMatch[1] : null

    if (!tweetId) {
      return (
        <div key={key} className="mb-4">
          <div className="border border-muted rounded-lg p-4 bg-muted/50">
            <p className="text-sm text-muted-foreground mb-2">Invalid Twitter URL</p>
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {src}
            </a>
          </div>
        </div>
      )
    }

    const isLoading = loadingTweets[key] !== false

    // Set up timeout to hide loading state if tweet doesn't load within 10 seconds
    React.useEffect(() => {
      if (isLoading) {
        const timeout = setTimeout(() => {
          setLoadingTweets(prev => ({ ...prev, [key]: false }))
        }, 10000)

        return () => clearTimeout(timeout)
      }
    }, [key, isLoading])

    return (
      <div key={key} className="mb-4">
        {isLoading && (
          <div className="border border-muted rounded-lg p-6 bg-muted/50 flex items-center justify-center">
            <div className="text-center space-y-2">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading Twitter post...</p>
            </div>
          </div>
        )}
        <div className={isLoading ? 'hidden' : ''}>
          <TwitterTweetEmbed
            tweetId={tweetId}
            options={{
              conversation: 'none',
              theme: 'dark'
            }}
            onLoad={() => {
              setLoadingTweets(prev => ({ ...prev, [key]: false }))
            }}
          />
        </div>
      </div>
    )
  }

  const renderMathematics = (element: any, key: string) => {
    const { tex } = element.attrs || {}

    if (!tex) return null

    return (
      <div key={key} className="mb-4">
        <div className="text-foreground rounded p-1 hover:bg-accent cursor-pointer">
          <span className="font-mono">{tex}</span>
        </div>
      </div>
    )
  }

  const renderTaskList = (element: any, key: string) => {
    const { label } = element.attrs || {}
    const value = formData[key]?.value || []
    const isReadOnly = readOnly

    const handleTaskChange = (taskText: string, checked: boolean) => {
      if (isReadOnly) return
      let newValue = [...value]
      if (checked) {
        if (!newValue.includes(taskText)) {
          newValue.push(taskText)
        }
      } else {
        newValue = newValue.filter(v => v !== taskText)
      }
      onChange(key, newValue, { label: label || 'Task List', type: 'taskList' })
    }

    return (
      <div key={key} className="mb-6">
        {label && (
          <Label className="text-sm font-medium mb-3 block">
            {label}
          </Label>
        )}
        <div className="space-y-2">
          {element.content?.map((item: any, index: number) => {
            const itemKey = `${key}-task-${index}`
            const text = extractTextContent(item.content)
            const isChecked = value.includes(text)

            return (
              <div key={itemKey} className="flex items-center space-x-2">
                <Checkbox
                  id={itemKey}
                  checked={isChecked}
                  onCheckedChange={isReadOnly ? undefined : (checked) => handleTaskChange(text, checked as boolean)}
                  disabled={isReadOnly}
                />
                <Label htmlFor={itemKey} className="text-sm font-normal cursor-pointer">
                  {text}
                </Label>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // New function to render inline content with formatting
  const renderInlineContent = (content: any[]): React.ReactNode => {
    if (!content || !Array.isArray(content)) return ''

    return content.map((item, index) => {
      if (item.type === 'text') {
        let text = item.text || ''

        // Apply text marks (bold, italic, etc.)
        if (item.marks && item.marks.length > 0) {
          // Apply marks by wrapping the text in the appropriate elements
          let wrappedText: React.ReactNode = text

          item.marks.forEach((mark: any, markIndex: number) => {
            const key = `${index}-mark-${markIndex}`

            switch (mark.type) {
              case 'bold':
                wrappedText = <strong key={key}>{wrappedText}</strong>
                break
              case 'italic':
                wrappedText = <em key={key}>{wrappedText}</em>
                break
              case 'underline':
                wrappedText = <u key={key}>{wrappedText}</u>
                break
              case 'strike':
                wrappedText = <s key={key}>{wrappedText}</s>
                break
              case 'code':
                wrappedText = <code key={key} className="rounded-md bg-muted px-1.5 py-1 font-mono font-medium text-sm">{wrappedText}</code>
                break
              case 'link':
                wrappedText = (
                  <a
                    key={key}
                    href={mark.attrs?.href || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    {wrappedText}
                  </a>
                )
                break
              case 'textStyle':
                const color = mark.attrs?.color
                if (color) {
                  // Handle hex color values from the editor
                  if (color.startsWith('#')) {
                    wrappedText = <span key={key} style={{ color }}>{wrappedText}</span>
                  } else {
                    // Handle named colors
                    const colorClasses: Record<string, string> = {
                      'default': 'text-foreground',
                      'muted': 'text-muted-foreground',
                      'primary': 'text-primary',
                      'secondary': 'text-secondary',
                      'destructive': 'text-destructive',
                      'accent': 'text-accent-foreground',
                      'var(--novel-black)': 'text-foreground',
                      // Add specific color mappings
                      'purple': 'text-purple-600 dark:text-purple-400',
                      'red': 'text-red-600 dark:text-red-400',
                      'yellow': 'text-yellow-600 dark:text-yellow-400',
                      'blue': 'text-blue-600 dark:text-blue-400',
                      'green': 'text-green-600 dark:text-green-400',
                      'orange': 'text-orange-600 dark:text-orange-400',
                      'pink': 'text-pink-600 dark:text-pink-400',
                      'gray': 'text-gray-600 dark:text-gray-400'
                    }
                    const colorClass = colorClasses[color] || 'text-foreground'
                    wrappedText = <span key={key} className={colorClass}>{wrappedText}</span>
                  }
                }
                break
              case 'highlight':
                const highlightColor = mark.attrs?.color
                if (highlightColor) {
                  // Handle CSS variable colors from the editor
                  const colorMappings: Record<string, string> = {
                    'var(--novel-highlight-default)': 'bg-gray-200 dark:bg-gray-700',
                    'var(--novel-highlight-purple)': 'bg-purple-200 dark:bg-purple-800',
                    'var(--novel-highlight-red)': 'bg-red-200 dark:bg-red-800',
                    'var(--novel-highlight-yellow)': 'bg-yellow-200 dark:bg-yellow-800',
                    'var(--novel-highlight-blue)': 'bg-blue-200 dark:bg-blue-800',
                    'var(--novel-highlight-green)': 'bg-green-200 dark:bg-green-800',
                    'var(--novel-highlight-orange)': 'bg-orange-200 dark:bg-orange-800',
                    'var(--novel-highlight-pink)': 'bg-pink-200 dark:bg-pink-800',
                    'var(--novel-highlight-gray)': 'bg-gray-200 dark:bg-gray-700'
                  }
                  const bgClass = colorMappings[highlightColor] || 'bg-yellow-200 dark:bg-yellow-800'
                  wrappedText = <mark key={key} className={bgClass}>{wrappedText}</mark>
                } else {
                  wrappedText = <mark key={key} className="bg-yellow-200 dark:bg-yellow-800">{wrappedText}</mark>
                }
                break
              case 'aiHighlight':
                const aiHighlightColor = mark.attrs?.color
                if (aiHighlightColor) {
                  wrappedText = <mark key={key} style={{ backgroundColor: aiHighlightColor }}>{wrappedText}</mark>
                } else {
                  wrappedText = <mark key={key} className="bg-blue-200 dark:bg-blue-800">{wrappedText}</mark>
                }
                break
            }
          })

          return wrappedText
        }

        return text
      }

      if (item.content) {
        return renderInlineContent(item.content)
      }

      return ''
    })
  }

  const extractTextContent = (content: any[]): string => {
    if (!content || !Array.isArray(content)) return ''

    return content
      .map(item => {
        if (item.type === 'text') {
          return item.text || ''
        }
        if (item.content) {
          return extractTextContent(item.content)
        }
        return ''
      })
      .join('')
  }

  if (!formDefinition || !formDefinition.content) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No form content available</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {formDefinition.content.map((element: any, index: number) =>
        renderFormElement(element, index)
      )}
    </div>
  )
}
