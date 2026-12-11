# Design inventory (generated)

Written from the code by the kit's `tooling/inventory.py`; never edited by hand. To bring it up to
date: `python3 -I ~/Projects/claude-kit/tooling/inventory.py --write`.

| part | level | built from | relation | file |
|---|---|---|---|---|
| Button | atom | | new | src/components/ui/button.tsx |
| Card | atom | | new | src/components/ui/card.tsx |
| Collapsible | atom | | new | src/components/ui/collapsible.tsx |
| Command | atom | | new | src/components/ui/command.tsx |
| DropdownMenu | atom | | new | src/components/ui/dropdown-menu.tsx |
| EmptyState | atom | | new | src/components/ErrorState.tsx |
| GoogleIcon | atom | | new | src/components/GoogleIcon.tsx |
| icons | atom | | new | src/components/icons.tsx |
| Input | atom | | new | src/components/ui/input.tsx |
| Kbd | atom | | new | src/components/Kbd.tsx |
| Label | atom | | new | src/components/ui/label.tsx |
| MappingStrip | atom | | new | src/components/MappingStrip.tsx |
| MinimapToggle | atom | | new | src/components/MinimapToggle.tsx |
| Popover | atom | | new | src/components/ui/popover.tsx |
| PositionLabel | atom | | new | src/components/PositionLabel.tsx |
| ScrollArea | atom | | new | src/components/ui/scroll-area.tsx |
| Select | atom | | new | src/components/ui/select.tsx |
| SiteFooter | atom | | new | src/components/SiteFooter.tsx |
| sonner | atom | | new | src/components/ui/sonner.tsx |
| StatusChip | atom | | new | src/components/StatusChip.tsx |
| Toggle | atom | | new | src/components/ui/toggle.tsx |
| ToggleGroup | atom | | new | src/components/ui/toggle-group.tsx |
| TripleArrow | atom | | new | src/components/TripleArrow.tsx |
| TypeBadge | atom | | new | src/components/TypeBadge.tsx |
| EpisodeList | molecule | icons | new | src/components/EpisodeList.tsx |
| ErrorState | molecule | Button | new | src/components/ErrorState.tsx |
| FetchError | molecule | Button | new | src/components/FetchError.tsx |
| Header | molecule | Button, DropdownMenu | new | src/components/Header.tsx |
| InlineNewReaderForm | molecule | Button, Input, Label | new | src/components/library/InlineNewReaderForm.tsx |
| MangaMappingDisplay | molecule | TypeBadge | new | src/components/MangaMappingDisplay.tsx |
| SeriesCombobox | molecule | Command, Popover | new | src/components/SeriesCombobox.tsx |
| StepperInput | molecule | Input | new | src/components/StepperInput.tsx |
| ViewModeToggle | molecule | ToggleGroup | extends ToggleGroup | src/components/library/ViewModeToggle.tsx |
| AnimeCard | organism | Card, EpisodeList, InlinePositionRow, MappingStrip, MinimapToggle, StatusChip, TypeBadge | extends Card | src/components/AnimeCard.tsx |
| CatalogField | organism | AnimeCard, EmptyState, StatusChip | new | src/interfaces/field/CatalogField.tsx |
| CollectionSection | organism | Button, Card, icons, InlineNewReaderForm, Input, Label, PositionLabel, Select | extends Card | src/components/CollectionSection.tsx |
| ErrorBoundary | organism | ErrorPage | new | src/components/ErrorBoundary.tsx |
| ErrorPage | organism | Header | new | src/components/ErrorState.tsx |
| Field | organism | CatalogField, ErrorState, Kbd | new | src/interfaces/field/index.tsx |
| InlinePositionRow | organism | PositionLabel, StepperInput | new | src/components/InlinePositionRow.tsx |
| LibraryFlatView | organism | SeriesCard, ToggleGroup, ViewModeToggle | new | src/components/library/LibraryFlatView.tsx |
| LibraryGroupedView | organism | Button, Card, Input, Label, SeriesCard, SeriesCombobox, ToggleGroup, TripleArrow, ViewModeToggle | new | src/components/library/LibraryGroupedView.tsx |
| NewReaderForm | organism | Button, Card, Input, Label, SeriesCombobox | extends Card | src/components/library/NewReaderForm.tsx |
| NewSeriesForm | organism | Button, Card, InlineNewReaderForm, Input, Label, Select, SeriesCombobox | extends Card | src/components/library/NewSeriesForm.tsx |
| SeriesCard | organism | Button, Card, icons, InlineNewReaderForm, Input, Label, Select | new | src/components/library/SeriesCard.tsx |
| About | page | Collapsible, Header, SiteFooter, TripleArrow | new | src/pages/About.tsx |
| AnimeDetail | page | Card, CollectionSection, ErrorPage, ErrorState, Header, icons, MangaMappingDisplay, MappingStrip, ScrollArea, SiteFooter, StatusChip, TypeBadge | new | src/pages/AnimeDetail.tsx |
| Auth | page | Button, Card, GoogleIcon, Input, Label | new | src/pages/Auth.tsx |
| Index | page | ErrorState, Header | new | src/pages/Index.tsx |
| Library | page | Button, Header, LibraryFlatView, LibraryGroupedView, NewReaderForm, NewSeriesForm, SiteFooter | new | src/pages/Library.tsx |
| NotFound | page | ErrorPage | new | src/pages/NotFound.tsx |

51 parts: 24 atoms, 9 molecules, 12 organisms, 0 templates, 6 pages, 0 unsure.
Tokens: src/index.css (96 named values).

## Foundations

| role | tokens | names |
|---|---|---|
| color | 64 | --accent, --accent-foreground, --background, --border, --border-strong, --card, --card-foreground, --color-accent, --color-accent-foreground, --color-background, --color-border, --color-border-strong, ... and 52 more |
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
| .text-sm | Tailwind's default `--text-sm`; worn 95 times in 29 files | Tailwind's default theme |
| .text-xl | Tailwind's default `--text-xl`; worn 3 times in 1 file | Tailwind's default theme |
| .text-xs | Tailwind's default `--text-xs`; worn 142 times in 24 files | Tailwind's default theme |

9 named text styles.
