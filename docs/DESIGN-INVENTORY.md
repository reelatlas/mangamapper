# Design inventory (generated)

Written from the code by the kit's `tooling/inventory.py`; never edited by hand. To bring it up to
date: `python3 -I ~/Projects/claude-kit/tooling/inventory.py --write`.

| part | level | built from | relation | file |
|---|---|---|---|---|
| Button | atom | | | src/components/ui/button.tsx |
| Card | atom | | | src/components/ui/card.tsx |
| Collapsible | atom | | | src/components/ui/collapsible.tsx |
| Command | atom | | | src/components/ui/command.tsx |
| DropdownMenu | atom | | | src/components/ui/dropdown-menu.tsx |
| GoogleIcon | atom | | | src/components/GoogleIcon.tsx |
| icons | atom | | | src/components/icons.tsx |
| Input | atom | | | src/components/ui/input.tsx |
| Kbd | atom | | | src/components/Kbd.tsx |
| Label | atom | | | src/components/ui/label.tsx |
| MappingStrip | atom | | | src/components/MappingStrip.tsx |
| MinimapToggle | atom | | | src/components/MinimapToggle.tsx |
| Popover | atom | | | src/components/ui/popover.tsx |
| PositionLabel | atom | | | src/components/PositionLabel.tsx |
| ScrollArea | atom | | | src/components/ui/scroll-area.tsx |
| Select | atom | | | src/components/ui/select.tsx |
| SiteFooter | atom | | | src/components/SiteFooter.tsx |
| sonner | atom | | | src/components/ui/sonner.tsx |
| StatusChip | atom | | | src/components/StatusChip.tsx |
| Toggle | atom | | | src/components/ui/toggle.tsx |
| ToggleGroup | atom | | | src/components/ui/toggle-group.tsx |
| TripleArrow | atom | | | src/components/TripleArrow.tsx |
| TypeBadge | atom | | | src/components/TypeBadge.tsx |
| EpisodeList | molecule | icons | | src/components/EpisodeList.tsx |
| ErrorBoundary | molecule | Button | | src/components/ErrorBoundary.tsx |
| FetchError | molecule | Button | | src/components/FetchError.tsx |
| Header | molecule | Button, DropdownMenu | | src/components/Header.tsx |
| InlineNewReaderForm | molecule | Button, Input, Label | | src/components/library/InlineNewReaderForm.tsx |
| MangaMappingDisplay | molecule | TypeBadge | | src/components/MangaMappingDisplay.tsx |
| SeriesCombobox | molecule | Command, Popover | | src/components/SeriesCombobox.tsx |
| StepperInput | molecule | Input | | src/components/StepperInput.tsx |
| ViewModeToggle | molecule | ToggleGroup | | src/components/library/ViewModeToggle.tsx |
| AnimeCard | organism | Card, EpisodeList, InlinePositionRow, MappingStrip, MinimapToggle, StatusChip, TypeBadge | | src/components/AnimeCard.tsx |
| CatalogField | organism | AnimeCard, StatusChip | | src/components/CatalogField.tsx |
| CollectionSection | organism | Button, Card, icons, InlineNewReaderForm, Input, Label, PositionLabel, Select | | src/components/CollectionSection.tsx |
| EpisodeJump | organism | StepperInput, TypeBadge | new | src/components/EpisodeJump.tsx |
| InlinePositionRow | organism | PositionLabel, StepperInput | | src/components/InlinePositionRow.tsx |
| LibraryFlatView | organism | SeriesCard, ToggleGroup, ViewModeToggle | | src/components/library/LibraryFlatView.tsx |
| LibraryGroupedView | organism | Button, Card, Input, Label, SeriesCard, SeriesCombobox, ToggleGroup, TripleArrow, ViewModeToggle | | src/components/library/LibraryGroupedView.tsx |
| NewReaderForm | organism | Button, Card, Input, Label, SeriesCombobox | | src/components/library/NewReaderForm.tsx |
| NewSeriesForm | organism | Button, Card, InlineNewReaderForm, Input, Label, Select, SeriesCombobox | | src/components/library/NewSeriesForm.tsx |
| SeriesCard | organism | Button, Card, icons, InlineNewReaderForm, Input, Label, Select | | src/components/library/SeriesCard.tsx |
| About | page | Collapsible, Header, SiteFooter, TripleArrow | | src/pages/About.tsx |
| AnimeDetail | page | Button, Card, CollectionSection, EpisodeJump, FetchError, Header, icons, MangaMappingDisplay, MappingStrip, ScrollArea, SiteFooter, StatusChip, TypeBadge | | src/pages/AnimeDetail.tsx |
| Auth | page | Button, Card, GoogleIcon, Input, Label | | src/pages/Auth.tsx |
| Index | page | CatalogField, FetchError, Header, Kbd | | src/pages/Index.tsx |
| Library | page | Button, Header, LibraryFlatView, LibraryGroupedView, NewReaderForm, NewSeriesForm, SiteFooter | | src/pages/Library.tsx |
| NotFound | page | | | src/pages/NotFound.tsx |

48 parts: 23 atoms, 9 molecules, 10 organisms, 0 templates, 6 pages, 0 unsure.
Tokens: src/index.css (90 named values).

## Foundations

| role | tokens | names |
|---|---|---|
| color | 58 | --accent, --accent-foreground, --background, --border, --border-strong, --card, --card-foreground, --color-accent, --color-accent-foreground, --color-background, --color-border, --color-border-strong, ... and 46 more |
| type | 17 | --font-mono, --font-sans, --text-body, --text-body--font, --text-body--font-family, --text-body--font-weight, --text-body--line-height, --text-heading-3--font, --text-heading-3--font-family, --text-heading-3--font-weight, --text-heading-3--line-height, --text-heading-3, ... and 5 more |
| spacing | 6 | --spacing, --spacing-label, --spacing-label-block, --spacing-loose, --spacing-region, --spacing-tight |
| radius | 4 | --radius, --radius-lg, --radius-md, --radius-sm |
| shadow | 5 | --shadow-2xs, --shadow-lg, --shadow-md, --shadow-sm, --shadow-xs |

| text style | set as | file |
|---|---|---|
| --text-body | 400 var(--text-sm)/var(--text-sm--line-height) var(--font-mono) | src/index.css |
| --text-heading-3 | 600 18px/1.25 var(--font-mono) | src/index.css |
| --text-label | 400 var(--text-xs)/var(--text-xs--line-height) var(--font-mono) | src/index.css |
| .text-2xl | Tailwind's default `--text-2xl`; worn 1 time in 1 file | Tailwind's default theme |
| .text-base | Tailwind's default `--text-base`; worn 4 times in 3 files | Tailwind's default theme |
| .text-lg | Tailwind's default `--text-lg`; worn 1 time in 1 file | Tailwind's default theme |
| .text-sm | Tailwind's default `--text-sm`; worn 96 times in 30 files | Tailwind's default theme |
| .text-xl | Tailwind's default `--text-xl`; worn 3 times in 1 file | Tailwind's default theme |
| .text-xs | Tailwind's default `--text-xs`; worn 142 times in 25 files | Tailwind's default theme |

9 named text styles.
