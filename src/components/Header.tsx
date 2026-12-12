import { BookMarked, Library } from 'lucide-react';

export type ActiveTab = 'browse' | 'reading-list';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  readingListCount: number;
}

export function Header({
  activeTab,
  onTabChange,
  readingListCount,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <div className="app-brand">
          <div className="app-brand__icon" aria-hidden="true">
            <Library size={24} />
          </div>
          <div>
            <h1 className="app-brand__title">Gutendex Library</h1>
            <p className="app-brand__subtitle">
              Discover Project Gutenberg classics &amp; curate your reading list
            </p>
          </div>
        </div>

        <nav className="app-tabs" role="tablist" aria-label="Primary views">
          <button
            type="button"
            role="tab"
            id="tab-browse"
            aria-selected={activeTab === 'browse'}
            aria-controls="panel-browse"
            className={`app-tab ${activeTab === 'browse' ? 'app-tab--active' : ''}`}
            onClick={() => onTabChange('browse')}
          >
            <Library size={16} aria-hidden="true" />
            <span>Browse Popular</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-reading-list"
            aria-selected={activeTab === 'reading-list'}
            aria-controls="panel-reading-list"
            className={`app-tab ${activeTab === 'reading-list' ? 'app-tab--active' : ''}`}
            onClick={() => onTabChange('reading-list')}
          >
            <BookMarked size={16} aria-hidden="true" />
            <span>Reading List</span>
            <span
              className="app-tab__badge"
              aria-label={`${readingListCount} saved books`}
            >
              {readingListCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
