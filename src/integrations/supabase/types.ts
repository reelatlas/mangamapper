export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      anime_progress: {
        Row: {
          anime_id: string
          id: string
          in_library: boolean
          last_read_chapter: string | null
          last_read_volume: number | null
          last_watched_episode: number | null
          notes: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anime_id: string
          id?: string
          in_library?: boolean
          last_read_chapter?: string | null
          last_read_volume?: number | null
          last_watched_episode?: number | null
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          anime_id?: string
          id?: string
          in_library?: boolean
          last_read_chapter?: string | null
          last_read_volume?: number | null
          last_watched_episode?: number | null
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chapter_anchors: {
        Row: {
          chapter: number
          chapters_adapted: string | null
          continue_chapter: number | null
          continue_kind: string | null
          continue_note: string | null
          continue_source: string | null
          created_at: string
          episode: number
          note: string | null
          series_id: string
          source: string
          start_chapter: number | null
          volume: number | null
        }
        ComputedFields: never
        Insert: {
          chapter: number
          chapters_adapted?: string | null
          continue_chapter?: number | null
          continue_kind?: string | null
          continue_note?: string | null
          continue_source?: string | null
          created_at?: string
          episode: number
          note?: string | null
          series_id: string
          source: string
          start_chapter?: number | null
          volume?: number | null
        }
        Update: {
          chapter?: number
          chapters_adapted?: string | null
          continue_chapter?: number | null
          continue_kind?: string | null
          continue_note?: string | null
          continue_source?: string | null
          created_at?: string
          episode?: number
          note?: string | null
          series_id?: string
          source?: string
          start_chapter?: number | null
          volume?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "chapter_anchors_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_annotations: {
        Row: {
          basis: string | null
          chapters: string | null
          created_at: string
          episode: number
          kind: string
          note: string | null
          origin: string
          series_id: string
        }
        ComputedFields: never
        Insert: {
          basis?: string | null
          chapters?: string | null
          created_at?: string
          episode: number
          kind: string
          note?: string | null
          origin?: string
          series_id: string
        }
        Update: {
          basis?: string | null
          chapters?: string | null
          created_at?: string
          episode?: number
          kind?: string
          note?: string | null
          origin?: string
          series_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_annotations_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_chapters: {
        Row: {
          certainty: string
          chapter: number | null
          created_at: string
          episode: number | null
          extent: string
          first_episode: number | null
          id: number
          note: string | null
          pages_from: number | null
          pages_to: number | null
          placement: string | null
          reshown: boolean
          seq: number
          series_id: string
          source_kind: string | null
          story_weight: string | null
          updated_at: string
          verdict: string | null
          volume: number | null
          watch_position: number | null
          work: string | null
          written_by: string
        }
        ComputedFields: never
        Insert: {
          certainty: string
          chapter?: number | null
          created_at?: string
          episode?: number | null
          extent: string
          first_episode?: number | null
          id?: never
          note?: string | null
          pages_from?: number | null
          pages_to?: number | null
          placement?: string | null
          reshown?: boolean
          seq: number
          series_id: string
          source_kind?: string | null
          story_weight?: string | null
          updated_at?: string
          verdict?: string | null
          volume?: number | null
          watch_position?: number | null
          work?: string | null
          written_by: string
        }
        Update: {
          certainty?: string
          chapter?: number | null
          created_at?: string
          episode?: number | null
          extent?: string
          first_episode?: number | null
          id?: never
          note?: string | null
          pages_from?: number | null
          pages_to?: number | null
          placement?: string | null
          reshown?: boolean
          seq?: number
          series_id?: string
          source_kind?: string | null
          story_weight?: string | null
          updated_at?: string
          verdict?: string | null
          volume?: number | null
          watch_position?: number | null
          work?: string | null
          written_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_chapters_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_chapters_read_from: {
        Row: {
          archived: boolean
          chapter: number | null
          created_at: string
          episode: number | null
          id: number
          kind: string
          lineage: string | null
          read_on: string | null
          series_id: string
          site: string | null
          tells: string | null
          updated_at: string
          url: string | null
          verdict: string | null
          watch_position: number | null
          written_by: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          chapter?: number | null
          created_at?: string
          episode?: number | null
          id?: never
          kind: string
          lineage?: string | null
          read_on?: string | null
          series_id: string
          site?: string | null
          tells?: string | null
          updated_at?: string
          url?: string | null
          verdict?: string | null
          watch_position?: number | null
          written_by: string
        }
        Update: {
          archived?: boolean
          chapter?: number | null
          created_at?: string
          episode?: number | null
          id?: never
          kind?: string
          lineage?: string | null
          read_on?: string | null
          series_id?: string
          site?: string | null
          tells?: string | null
          updated_at?: string
          url?: string | null
          verdict?: string | null
          watch_position?: number | null
          written_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_chapters_read_from_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_correspondence: {
        Row: {
          alignment: string
          ch_end: number | null
          ch_start: number | null
          created_at: string
          episode: number | null
          id: number
          note: string | null
          origin: string
          series_id: string
        }
        ComputedFields: never
        Insert: {
          alignment: string
          ch_end?: number | null
          ch_start?: number | null
          created_at?: string
          episode?: number | null
          id?: number
          note?: string | null
          origin?: string
          series_id: string
        }
        Update: {
          alignment?: string
          ch_end?: number | null
          ch_start?: number | null
          created_at?: string
          episode?: number | null
          id?: number
          note?: string | null
          origin?: string
          series_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_correspondence_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      episodes: {
        Row: {
          air_date: string | null
          format: string | null
          minted_by: string
          number: number
          series_id: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          air_date?: string | null
          format?: string | null
          minted_by: string
          number: number
          series_id: string
          title?: string
          type: string
        }
        Update: {
          air_date?: string | null
          format?: string | null
          minted_by?: string
          number?: number
          series_id?: string
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "episodes_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      franchises: {
        Row: {
          base_series_id: string | null
          created_at: string
          id: string
          note: string | null
          title: string
          title_native: string | null
        }
        ComputedFields: never
        Insert: {
          base_series_id?: string | null
          created_at?: string
          id: string
          note?: string | null
          title: string
          title_native?: string | null
        }
        Update: {
          base_series_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          title?: string
          title_native?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "franchises_base_series_id_fkey"
            columns: ["base_series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      ingest_afg_pages: {
        Row: {
          changed_at: string
          content_hash: string
          etag: string | null
          fetched_at: string
          last_modified: string | null
          raw: NonNullable<Json>
          raw_html: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          content_hash: string
          etag?: string | null
          fetched_at?: string
          last_modified?: string | null
          raw: NonNullable<Json>
          raw_html?: string | null
          slug: string
        }
        Update: {
          changed_at?: string
          content_hash?: string
          etag?: string | null
          fetched_at?: string
          last_modified?: string | null
          raw?: NonNullable<Json>
          raw_html?: string | null
          slug?: string
        }
        Relationships: []
      }
      ingest_afl_shows: {
        Row: {
          changed_at: string
          content_hash: string
          etag: string | null
          fetched_at: string
          last_modified: string | null
          raw: NonNullable<Json>
          slug: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          content_hash: string
          etag?: string | null
          fetched_at?: string
          last_modified?: string | null
          raw: NonNullable<Json>
          slug: string
        }
        Update: {
          changed_at?: string
          content_hash?: string
          etag?: string | null
          fetched_at?: string
          last_modified?: string | null
          raw?: NonNullable<Json>
          slug?: string
        }
        Relationships: []
      }
      ingest_anilist_media: {
        Row: {
          anilist_id: number
          changed_at: string
          content_hash: string
          fetched_at: string
          raw: NonNullable<Json>
          resolved_at: string | null
          resolved_hash: string | null
        }
        ComputedFields: never
        Insert: {
          anilist_id: number
          changed_at?: string
          content_hash: string
          fetched_at?: string
          raw: NonNullable<Json>
          resolved_at?: string | null
          resolved_hash?: string | null
        }
        Update: {
          anilist_id?: number
          changed_at?: string
          content_hash?: string
          fetched_at?: string
          raw?: NonNullable<Json>
          resolved_at?: string | null
          resolved_hash?: string | null
        }
        Relationships: []
      }
      ingest_anilist_rankings: {
        Row: {
          anilist_id: number
          fetched_at: string
          list: string
          rank: number
          raw: NonNullable<Json>
          snapshot: string
        }
        ComputedFields: never
        Insert: {
          anilist_id: number
          fetched_at?: string
          list: string
          rank: number
          raw: NonNullable<Json>
          snapshot: string
        }
        Update: {
          anilist_id?: number
          fetched_at?: string
          list?: string
          rank?: number
          raw?: NonNullable<Json>
          snapshot?: string
        }
        Relationships: []
      }
      ingest_flags: {
        Row: {
          created_at: string
          detail: NonNullable<Json>
          id: number
          kind: string
          resolved_at: string | null
          run_id: number | null
          series_key: string
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: NonNullable<Json>
          id?: never
          kind: string
          resolved_at?: string | null
          run_id?: number | null
          series_key: string
          source: string
          status?: string
        }
        Update: {
          created_at?: string
          detail?: NonNullable<Json>
          id?: never
          kind?: string
          resolved_at?: string | null
          run_id?: number | null
          series_key?: string
          source?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ingest_flags_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "ingest_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      ingest_fractionals: {
        Row: {
          air_date: string | null
          disposition: string | null
          fetched_at: string
          note: string | null
          position: number
          series_id: string
          source: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          air_date?: string | null
          disposition?: string | null
          fetched_at?: string
          note?: string | null
          position: number
          series_id: string
          source?: string
          title?: string | null
        }
        Update: {
          air_date?: string | null
          disposition?: string | null
          fetched_at?: string
          note?: string | null
          position?: number
          series_id?: string
          source?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ingest_wiki_fractionals_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      ingest_mangaupdates: {
        Row: {
          changed_at: string
          content_hash: string
          fetched_at: string
          manga_anilist_id: number
          mangadex_uuid: string | null
          mu_series_id: number
          mu_slug: string | null
          raw: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          content_hash: string
          fetched_at?: string
          manga_anilist_id: number
          mangadex_uuid?: string | null
          mu_series_id: number
          mu_slug?: string | null
          raw: NonNullable<Json>
        }
        Update: {
          changed_at?: string
          content_hash?: string
          fetched_at?: string
          manga_anilist_id?: number
          mangadex_uuid?: string | null
          mu_series_id?: number
          mu_slug?: string | null
          raw?: NonNullable<Json>
        }
        Relationships: []
      }
      ingest_resolve_holds: {
        Row: {
          afl_slug: string
          first_held_at: string
          held_at: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          afl_slug: string
          first_held_at?: string
          held_at?: string
          reason: string
        }
        Update: {
          afl_slug?: string
          first_held_at?: string
          held_at?: string
          reason?: string
        }
        Relationships: []
      }
      ingest_runs: {
        Row: {
          changed: number
          fetched: number
          finished_at: string | null
          flagged: number
          id: number
          note: string | null
          source: string
          started_at: string
          status: string
          unchanged: number
        }
        ComputedFields: never
        Insert: {
          changed?: number
          fetched?: number
          finished_at?: string | null
          flagged?: number
          id?: never
          note?: string | null
          source: string
          started_at?: string
          status?: string
          unchanged?: number
        }
        Update: {
          changed?: number
          fetched?: number
          finished_at?: string | null
          flagged?: number
          id?: never
          note?: string | null
          source?: string
          started_at?: string
          status?: string
          unchanged?: number
        }
        Relationships: []
      }
      ingest_wikipedia_chapters: {
        Row: {
          changed_at: string
          content_hash: string
          fetched_at: string
          manga_anilist_id: number
          page_title: string
          raw_wikitext: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          content_hash: string
          fetched_at?: string
          manga_anilist_id: number
          page_title: string
          raw_wikitext: string
        }
        Update: {
          changed_at?: string
          content_hash?: string
          fetched_at?: string
          manga_anilist_id?: number
          page_title?: string
          raw_wikitext?: string
        }
        Relationships: []
      }
      manga_reader_sites: {
        Row: {
          anime_id: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          series_url: string | null
          updated_at: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anime_id?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          series_url?: string | null
          updated_at?: string
          url: string
          user_id: string
        }
        Update: {
          anime_id?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          series_url?: string | null
          updated_at?: string
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      related_work_external_ids: {
        Row: {
          anilist_id: number
          created_at: string
          external_id: string
          registered_by: string
          source: string
        }
        ComputedFields: never
        Insert: {
          anilist_id: number
          created_at?: string
          external_id: string
          registered_by: string
          source: string
        }
        Update: {
          anilist_id?: number
          created_at?: string
          external_id?: string
          registered_by?: string
          source?: string
        }
        Relationships: []
      }
      series: {
        Row: {
          afl_slug: string | null
          aired_episodes: number
          anilist_id: number | null
          asterisk_review: string | null
          average_score: number | null
          banner_url: string | null
          continue_from_chapter: number | null
          cover_color: string | null
          cover_url: string | null
          duration_min: number | null
          end_date: string | null
          external_links: NonNullable<Json>
          favourites: number | null
          format: string | null
          franchise_id: string | null
          genres: string[]
          id: string
          is_adult: boolean
          latest_known_chapters: number | null
          mal_id: number | null
          manga_anilist_id: number | null
          manga_start_chapter: number | null
          manga_start_volume: number | null
          manga_status: string | null
          mapping_mode: string
          max_adapted_chapter: number | null
          mean_score: number | null
          next_airing_at: string | null
          origin_country: string | null
          permanence: string | null
          popularity: number
          search_text: string
          season: string | null
          season_year: number | null
          short_names: string[]
          source_origin_country: string | null
          source_relation: string | null
          source_type: string | null
          start_date: string | null
          status: string
          studios: string[]
          synonyms: string[]
          synopsis_html: string | null
          tags: NonNullable<Json>
          title: string
          title_english: string | null
          title_native: string | null
          title_romanized: string | null
          total_chapters: number | null
          total_episodes: number | null
          total_volumes: number | null
          trending: number | null
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          afl_slug?: string | null
          aired_episodes?: number
          anilist_id?: number | null
          asterisk_review?: string | null
          average_score?: number | null
          banner_url?: string | null
          continue_from_chapter?: number | null
          cover_color?: string | null
          cover_url?: string | null
          duration_min?: number | null
          end_date?: string | null
          external_links?: NonNullable<Json>
          favourites?: number | null
          format?: string | null
          franchise_id?: string | null
          genres?: string[]
          id: string
          is_adult?: boolean
          latest_known_chapters?: number | null
          mal_id?: number | null
          manga_anilist_id?: number | null
          manga_start_chapter?: number | null
          manga_start_volume?: number | null
          manga_status?: string | null
          mapping_mode?: string
          max_adapted_chapter?: number | null
          mean_score?: number | null
          next_airing_at?: string | null
          origin_country?: string | null
          permanence?: string | null
          popularity?: number
          search_text?: string
          season?: string | null
          season_year?: number | null
          short_names?: string[]
          source_origin_country?: string | null
          source_relation?: string | null
          source_type?: string | null
          start_date?: string | null
          status: string
          studios?: string[]
          synonyms?: string[]
          synopsis_html?: string | null
          tags?: NonNullable<Json>
          title: string
          title_english?: string | null
          title_native?: string | null
          title_romanized?: string | null
          total_chapters?: number | null
          total_episodes?: number | null
          total_volumes?: number | null
          trending?: number | null
          updated_at?: string
          visibility?: string
        }
        Update: {
          afl_slug?: string | null
          aired_episodes?: number
          anilist_id?: number | null
          asterisk_review?: string | null
          average_score?: number | null
          banner_url?: string | null
          continue_from_chapter?: number | null
          cover_color?: string | null
          cover_url?: string | null
          duration_min?: number | null
          end_date?: string | null
          external_links?: NonNullable<Json>
          favourites?: number | null
          format?: string | null
          franchise_id?: string | null
          genres?: string[]
          id?: string
          is_adult?: boolean
          latest_known_chapters?: number | null
          mal_id?: number | null
          manga_anilist_id?: number | null
          manga_start_chapter?: number | null
          manga_start_volume?: number | null
          manga_status?: string | null
          mapping_mode?: string
          max_adapted_chapter?: number | null
          mean_score?: number | null
          next_airing_at?: string | null
          origin_country?: string | null
          permanence?: string | null
          popularity?: number
          search_text?: string
          season?: string | null
          season_year?: number | null
          short_names?: string[]
          source_origin_country?: string | null
          source_relation?: string | null
          source_type?: string | null
          start_date?: string | null
          status?: string
          studios?: string[]
          synonyms?: string[]
          synopsis_html?: string | null
          tags?: NonNullable<Json>
          title?: string
          title_english?: string | null
          title_native?: string | null
          title_romanized?: string | null
          total_chapters?: number | null
          total_episodes?: number | null
          total_volumes?: number | null
          trending?: number | null
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "series_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
        ]
      }
      series_arcs: {
        Row: {
          ch_end: number | null
          ch_start: number | null
          created_at: string
          ep_end: number | null
          ep_start: number | null
          kind: string
          label: string
          note: string | null
          ordinal: number
          origin: string
          series_id: string
        }
        ComputedFields: never
        Insert: {
          ch_end?: number | null
          ch_start?: number | null
          created_at?: string
          ep_end?: number | null
          ep_start?: number | null
          kind: string
          label: string
          note?: string | null
          ordinal: number
          origin?: string
          series_id: string
        }
        Update: {
          ch_end?: number | null
          ch_start?: number | null
          created_at?: string
          ep_end?: number | null
          ep_start?: number | null
          kind?: string
          label?: string
          note?: string | null
          ordinal?: number
          origin?: string
          series_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "series_arcs_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      series_components: {
        Row: {
          afl_offset: number
          afl_slug: string | null
          air_date: string | null
          anilist_id: number
          episode_end: number | null
          episode_start: number | null
          kind: string
          label: string | null
          season_order: number
          series_id: string
          watch_position: number | null
        }
        ComputedFields: never
        Insert: {
          afl_offset?: number
          afl_slug?: string | null
          air_date?: string | null
          anilist_id: number
          episode_end?: number | null
          episode_start?: number | null
          kind?: string
          label?: string | null
          season_order: number
          series_id: string
          watch_position?: number | null
        }
        Update: {
          afl_offset?: number
          afl_slug?: string | null
          air_date?: string | null
          anilist_id?: number
          episode_end?: number | null
          episode_start?: number | null
          kind?: string
          label?: string | null
          season_order?: number
          series_id?: string
          watch_position?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "series_components_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      series_external_ids: {
        Row: {
          created_at: string
          external_id: string
          series_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_id: string
          series_id: string
          source: string
        }
        Update: {
          created_at?: string
          external_id?: string
          series_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "series_external_ids_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      series_ledger: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id: string
          note?: string | null
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          note?: string | null
        }
        Relationships: []
      }
      series_relations: {
        Row: {
          from_series: string
          kind: string
          to_series: string
        }
        ComputedFields: never
        Insert: {
          from_series: string
          kind: string
          to_series: string
        }
        Update: {
          from_series?: string
          kind?: string
          to_series?: string
        }
        Relationships: [
          {
            foreignKeyName: "series_relations_from_series_fkey"
            columns: ["from_series"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "series_relations_to_series_fkey"
            columns: ["to_series"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      series_scopes: {
        Row: {
          afl_slug: string | null
          end_chapter: number | null
          end_volume: number | null
          note: string | null
          series_id: string
          start_chapter: number | null
          start_volume: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          afl_slug?: string | null
          end_chapter?: number | null
          end_volume?: number | null
          note?: string | null
          series_id: string
          start_chapter?: number | null
          start_volume?: number | null
          updated_at?: string
        }
        Update: {
          afl_slug?: string | null
          end_chapter?: number | null
          end_volume?: number | null
          note?: string | null
          series_id?: string
          start_chapter?: number | null
          start_volume?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "series_scopes_series_fk"
            columns: ["series_id"]
            isOneToOne: true
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
      source_map: {
        Row: {
          afg_slug: string | null
          afl_slug: string
          anilist_id: number | null
          confidence: number
          created_at: string
          disposition: string
          mal_id: number | null
          match_method: string
          note: string | null
          updated_at: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          afg_slug?: string | null
          afl_slug: string
          anilist_id?: number | null
          confidence?: number
          created_at?: string
          disposition?: string
          mal_id?: number | null
          match_method: string
          note?: string | null
          updated_at?: string
          verified?: boolean
        }
        Update: {
          afg_slug?: string | null
          afl_slug?: string
          anilist_id?: number | null
          confidence?: number
          created_at?: string
          disposition?: string
          mal_id?: number | null
          match_method?: string
          note?: string | null
          updated_at?: string
          verified?: boolean
        }
        Relationships: []
      }
      volume_boundaries: {
        Row: {
          chapter_end: number | null
          chapter_start: number
          created_at: string
          manga_anilist_id: number
          source: string
          source_page: string | null
          volume: number
        }
        ComputedFields: never
        Insert: {
          chapter_end?: number | null
          chapter_start: number
          created_at?: string
          manga_anilist_id: number
          source?: string
          source_page?: string | null
          volume: number
        }
        Update: {
          chapter_end?: number | null
          chapter_start?: number
          created_at?: string
          manga_anilist_id?: number
          source?: string
          source_page?: string | null
          volume?: number
        }
        Relationships: []
      }
      watch_order_entries: {
        Row: {
          air_date: string | null
          anilist_id: number | null
          chapter: number | null
          chapters_adapted: string | null
          created_at: string
          display_label: string | null
          kind: string | null
          note: string | null
          origin: string
          position: number
          relation: string | null
          series_id: string
          standing: string | null
          title: string
          volume: number | null
        }
        ComputedFields: never
        Insert: {
          air_date?: string | null
          anilist_id?: number | null
          chapter?: number | null
          chapters_adapted?: string | null
          created_at?: string
          display_label?: string | null
          kind?: string | null
          note?: string | null
          origin?: string
          position: number
          relation?: string | null
          series_id: string
          standing?: string | null
          title: string
          volume?: number | null
        }
        Update: {
          air_date?: string | null
          anilist_id?: number | null
          chapter?: number | null
          chapters_adapted?: string | null
          created_at?: string
          display_label?: string | null
          kind?: string | null
          note?: string | null
          origin?: string
          position?: number
          relation?: string | null
          series_id?: string
          standing?: string | null
          title?: string
          volume?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "watch_order_entries_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      empty_episode_chapters: { Args: { positions: Json }; Returns: Json }
      invoke_edge_refresh: { Args: { fn: string }; Returns: undefined }
      replace_episode_chapters: { Args: { lists: Json }; Returns: Json }
      replace_episode_chapters_read_from: {
        Args: {
          chapter_rows: Json
          episode: number
          replaces: Json
          rows: Json
          series: string
          watch_position: number
        }
        Returns: Json
      }
      replace_series_relations: { Args: { rows: Json }; Returns: number }
      set_vault_secret: {
        Args: { secret_name: string; secret_value: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
