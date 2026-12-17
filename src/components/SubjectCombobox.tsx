import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import {
  SUBJECT_CATEGORIES,
  filterSubjects,
  type Subject,
} from '../data/subjects';

interface SubjectComboboxProps {
  value: string;
  onChange: (subjectName: string) => void;
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
}

export function SubjectCombobox({
  value,
  onChange,
  ariaLabel = 'Choose a subject',
  placeholder = 'Search 177 subjects',
  className = '',
}: SubjectComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const optionIdBase = useId();

  const results = useMemo(() => filterSubjects({ query }), [query]);
  const grouped = useMemo(() => {
    const map = new Map<string, Subject[]>();
    for (const subject of results) {
      const list = map.get(subject.category) ?? [];
      list.push(subject);
      map.set(subject.category, list);
    }
    return SUBJECT_CATEGORIES.filter((category) => map.has(category)).map((category) => ({
      category,
      items: map.get(category) ?? [],
    }));
  }, [results]);

  const ordered = useMemo(() => grouped.flatMap((group) => group.items), [grouped]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const openList = () => {
    setOpen(true);
    setQuery('');
  };

  const selectSubject = (subject: Subject) => {
    onChange(subject.name);
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setActiveIndex((index) => Math.min(ordered.length - 1, index + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(0, index - 1));
    } else if (event.key === 'Enter') {
      if (open && ordered[activeIndex]) {
        event.preventDefault();
        selectSubject(ordered[activeIndex]);
      }
    } else if (event.key === 'Escape') {
      setOpen(false);
      setQuery('');
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const active = document.getElementById(`${optionIdBase}-${activeIndex}`);
    active?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open, optionIdBase]);

  return (
    <div
      ref={rootRef}
      className={`combobox ${open ? 'is-open' : ''} ${className}`.trim()}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setQuery('');
        }
      }}
    >
      <div className="combobox-field">
        <Search size={18} aria-hidden="true" className="combobox-icon" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && ordered[activeIndex] ? `${optionIdBase}-${activeIndex}` : undefined}
          className="combobox-input"
          value={open ? query : value}
          placeholder={open ? placeholder : value || placeholder}
          onChange={(event) => {
            setQuery(event.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={openList}
          onClick={() => {
            if (!open) openList();
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck={false}
        />
        <ChevronDown size={18} aria-hidden="true" className="combobox-caret" />
      </div>
      {open && (
        <div className="combobox-popover">
          <div className="combobox-count" aria-live="polite">
            {results.length === 0 ? 'No subjects match that search.' : `${results.length} subject${results.length === 1 ? '' : 's'}`}
          </div>
          <ul id={listId} role="listbox" aria-label="Subjects" className="combobox-list">
            {grouped.map((group) => (
              <li key={group.category} role="presentation" className="combobox-group">
                <div className="combobox-group-label" role="presentation">
                  {group.category}
                </div>
                <ul role="group" aria-label={group.category} className="combobox-options">
                  {group.items.map((subject) => {
                    const index = ordered.indexOf(subject);
                    const selected = subject.name === value;
                    return (
                      <li
                        key={subject.slug}
                        id={`${optionIdBase}-${index}`}
                        role="option"
                        aria-selected={selected}
                        className={`combobox-option ${index === activeIndex ? 'is-active' : ''} ${selected ? 'is-selected' : ''}`}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => selectSubject(subject)}
                      >
                        <span className="combobox-option-main">
                          <span className="combobox-option-name">{subject.name}</span>
                          <span className="combobox-option-focus">{subject.focus}</span>
                        </span>
                        <span className="combobox-option-side">
                          <span className="combobox-level">{subject.level}</span>
                          {selected && <Check size={16} aria-hidden="true" />}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
