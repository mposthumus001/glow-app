export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AuState =
  | "NSW"
  | "VIC"
  | "QLD"
  | "WA"
  | "SA"
  | "TAS"
  | "ACT"
  | "NT";

export type FeedingMethod =
  | "breastfeeding"
  | "bottle"
  | "mixed"
  | "solids"
  | "other";

export type BabyEventType =
  | "breastfeed"
  | "bottle_feed"
  | "pump"
  | "formula"
  | "expressed_milk"
  | "solids"
  | "sleep"
  | "nappy"
  | "medication"
  | "milestone"
  | "note";

export type FeedSide = "left" | "right" | "both" | "none";

export type NappyType = "wet" | "dirty" | "both";

export type BabyEventRow = {
  id: string;
  parent_id: string;
  baby_id: string;
  family_id: string;
  event_type: BabyEventType;
  started_at: string;
  ended_at: string | null;
  amount_ml: number | null;
  side: FeedSide | null;
  notes: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type MapVisibility = "hidden" | "state_only" | "suburb_area";

export type AppState = "active" | "background" | "offline";

export type CircleType =
  | "general"
  | "birth_month"
  | "age_band"
  | "feeding_method"
  | "nicu"
  | "twins"
  | "local";

export type CircleStatus = "forming" | "active" | "paused" | "archived";

export type CircleMemberStatus = "active" | "left" | "removed" | "muted";

export type CircleReactionType =
  | "support"
  | "with_you"
  | "tiny_win"
  | "sending_care";

export type ReportReason =
  | "harmful"
  | "harassment"
  | "misinformation"
  | "privacy"
  | "spam"
  | "other";

export type ModerationStatus = "clean" | "flagged" | "removed";

export type ParentRow = {
  id: string;
  family_id: string | null;
  display_name: string;
  avatar_url: string | null;
  state: AuState;
  suburb_area: string | null;
  feeding_method: FeedingMethod | null;
  first_child: boolean;
  map_visibility: MapVisibility;
  subscription_status: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type CircleRow = {
  id: string;
  name: string;
  description: string | null;
  primary_state: AuState;
  baby_age_min_months: number;
  baby_age_max_months: number;
  circle_type: CircleType;
  status: CircleStatus;
  max_members: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type CircleMemberRow = {
  id: string;
  circle_id: string;
  parent_id: string;
  status: CircleMemberStatus;
  joined_at: string;
  last_read_at: string | null;
  last_read_message_id: string | null;
  deleted_at: string | null;
};

export type CircleMessageRow = {
  id: string;
  circle_id: string;
  parent_id: string;
  body: string;
  moderation_status: ModerationStatus;
  prompt_id: string | null;
  created_at: string;
  edited_at: string | null;
  deleted_at: string | null;
};

export type Database = {
  public: {
    Tables: {
      parents: {
        Row: ParentRow;
        Insert: Partial<ParentRow> & {
          id: string;
          display_name: string;
          state: AuState;
        };
        Update: Partial<ParentRow>;
        Relationships: [];
      };
      preferences: {
        Row: {
          parent_id: string;
          theme_mode: string;
          reduce_motion: boolean;
          map_visibility_default: MapVisibility;
          circle_activity_notifications: boolean;
          quiet_time_enabled: boolean;
          silent_from: string | null;
          silent_to: string | null;
          daily_encouragement: boolean;
          updated_at: string;
        };
        Insert: {
          parent_id: string;
          map_visibility_default?: MapVisibility;
        };
        Update: {
          map_visibility_default?: MapVisibility;
        };
        Relationships: [];
      };
      presence: {
        Row: {
          parent_id: string;
          online_status: boolean;
          app_state: AppState;
          state: AuState;
          suburb_area: string | null;
          approximate_lat: number | null;
          approximate_lng: number | null;
          map_visibility: MapVisibility;
          current_circle_id: string | null;
          last_seen_at: string;
          updated_at: string;
        };
        Insert: {
          parent_id: string;
          state: AuState;
          suburb_area?: string | null;
          map_visibility?: MapVisibility;
          online_status?: boolean;
          app_state?: AppState;
          approximate_lat?: number | null;
          approximate_lng?: number | null;
          current_circle_id?: string | null;
          last_seen_at?: string;
        };
        Update: {
          state?: AuState;
          suburb_area?: string | null;
          map_visibility?: MapVisibility;
          online_status?: boolean;
          app_state?: AppState;
          approximate_lat?: number | null;
          approximate_lng?: number | null;
          current_circle_id?: string | null;
          last_seen_at?: string;
        };
        Relationships: [];
      };
      babies: {
        Row: {
          id: string;
          parent_id: string;
          family_id: string;
          name: string;
          date_of_birth: string | null;
          due_date: string | null;
          feeding_method: FeedingMethod | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          parent_id: string;
          family_id: string;
          name: string;
          date_of_birth?: string | null;
          due_date?: string | null;
          feeding_method?: FeedingMethod | null;
        };
        Update: Partial<{
          name: string;
          date_of_birth: string | null;
          due_date: string | null;
          feeding_method: FeedingMethod | null;
        }>;
        Relationships: [];
      };
      baby_events: {
        Row: BabyEventRow;
        Insert: {
          parent_id: string;
          baby_id: string;
          family_id: string;
          event_type: BabyEventType;
          started_at?: string;
          ended_at?: string | null;
          amount_ml?: number | null;
          side?: FeedSide | null;
          notes?: string | null;
          metadata?: Json;
        };
        Update: Partial<{
          event_type: BabyEventType;
          started_at: string;
          ended_at: string | null;
          amount_ml: number | null;
          side: FeedSide | null;
          notes: string | null;
          metadata: Json;
          deleted_at: string | null;
        }>;
        Relationships: [];
      };
      circles: {
        Row: CircleRow;
        Insert: Partial<CircleRow> & {
          name: string;
          primary_state: AuState;
        };
        Update: Partial<CircleRow>;
        Relationships: [];
      };
      circle_members: {
        Row: CircleMemberRow;
        Insert: Partial<CircleMemberRow> & {
          circle_id: string;
          parent_id: string;
        };
        Update: Partial<CircleMemberRow>;
        Relationships: [];
      };
      circle_messages: {
        Row: CircleMessageRow;
        Insert: Partial<CircleMessageRow> & {
          circle_id: string;
          parent_id: string;
          body: string;
        };
        Update: Partial<CircleMessageRow>;
        Relationships: [];
      };
      circle_message_reactions: {
        Row: {
          id: string;
          message_id: string;
          parent_id: string;
          reaction_type: CircleReactionType;
          created_at: string;
        };
        Insert: {
          message_id: string;
          parent_id: string;
          reaction_type: CircleReactionType;
        };
        Update: Partial<{
          reaction_type: CircleReactionType;
        }>;
        Relationships: [];
      };
      circle_prompts: {
        Row: {
          id: string;
          circle_id: string;
          prompt_date: string;
          title: string | null;
          prompt_text: string;
          library_index: number | null;
          is_active: boolean;
          source: string;
          created_at: string;
        };
        Insert: Partial<{
          circle_id: string;
          prompt_date: string;
          prompt_text: string;
        }>;
        Update: Partial<{
          is_active: boolean;
        }>;
        Relationships: [];
      };
      hidden_messages: {
        Row: {
          id: string;
          parent_id: string;
          message_id: string;
          hidden_at: string;
        };
        Insert: {
          parent_id: string;
          message_id: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          reporter_parent_id: string;
          reported_parent_id: string | null;
          circle_id: string | null;
          message_id: string | null;
          reason: string;
          reason_code: ReportReason | null;
          notes: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          reporter_parent_id: string;
          reason: string;
          reported_parent_id?: string | null;
          circle_id?: string | null;
          message_id?: string | null;
          reason_code?: ReportReason | null;
          notes?: string | null;
          status?: string;
        };
        Update: Partial<{
          status: string;
          notes: string | null;
        }>;
        Relationships: [];
      };
      account_deletion_requests: {
        Row: {
          id: string;
          parent_id: string;
          status: "pending" | "cancelled" | "processed";
          reason: string | null;
          requested_at: string;
          processed_at: string | null;
          updated_at: string;
        };
        Insert: {
          parent_id: string;
          status?: "pending" | "cancelled" | "processed";
          reason?: string | null;
        };
        Update: Partial<{
          status: "pending" | "cancelled" | "processed";
          reason: string | null;
          processed_at: string | null;
        }>;
        Relationships: [];
      };
      app_feedback: {
        Row: {
          id: string;
          parent_id: string;
          category: "feedback" | "technical" | "safety" | "other";
          message: string;
          app_version: string | null;
          route_context: string | null;
          created_at: string;
        };
        Insert: {
          parent_id: string;
          category: "feedback" | "technical" | "safety" | "other";
          message: string;
          app_version?: string | null;
          route_context?: string | null;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      beta_feedback: {
        Row: {
          id: string;
          parent_id: string;
          category: "bug" | "confusing" | "suggestion" | "other";
          summary: string;
          details: string | null;
          route: string | null;
          app_version: string | null;
          environment: string | null;
          user_agent: string | null;
          viewport: string | null;
          contact_allowed: boolean;
          status: "new" | "reviewed" | "closed";
          created_at: string;
        };
        Insert: {
          parent_id: string;
          category: "bug" | "confusing" | "suggestion" | "other";
          summary: string;
          details?: string | null;
          route?: string | null;
          app_version?: string | null;
          environment?: string | null;
          user_agent?: string | null;
          viewport?: string | null;
          contact_allowed?: boolean;
          status?: "new" | "reviewed" | "closed";
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      shared_families: {
        Row: {
          id: string;
          owner_parent_id: string;
          name: string;
          status: "active" | "archived";
          created_at: string;
          updated_at: string;
          archived_at: string | null;
        };
        Insert: {
          owner_parent_id: string;
          name: string;
          status?: "active" | "archived";
          archived_at?: string | null;
        };
        Update: Partial<{
          name: string;
          status: "active" | "archived";
          archived_at: string | null;
        }>;
        Relationships: [];
      };
      shared_family_members: {
        Row: {
          id: string;
          shared_family_id: string;
          parent_id: string;
          role: "owner" | "member";
          status: "active" | "removed" | "left";
          joined_at: string;
          removed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          shared_family_id: string;
          parent_id: string;
          role: "owner" | "member";
          status?: "active" | "removed" | "left";
          removed_at?: string | null;
        };
        Update: Partial<{
          role: "owner" | "member";
          status: "active" | "removed" | "left";
          removed_at: string | null;
        }>;
        Relationships: [];
      };
      shared_family_invites: {
        Row: {
          id: string;
          shared_family_id: string;
          invited_email_normalized: string;
          invite_token_hash: string;
          invited_by_parent_id: string;
          status: "pending" | "accepted" | "revoked" | "expired";
          expires_at: string;
          accepted_at: string | null;
          accepted_by_parent_id: string | null;
          revoked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          shared_family_id: string;
          invited_email_normalized: string;
          invite_token_hash: string;
          invited_by_parent_id: string;
          status?: "pending" | "accepted" | "revoked" | "expired";
          expires_at: string;
        };
        Update: Partial<{
          status: "pending" | "accepted" | "revoked" | "expired";
          accepted_at: string | null;
          accepted_by_parent_id: string | null;
          revoked_at: string | null;
        }>;
        Relationships: [];
      };
      shared_family_moments: {
        Row: {
          id: string;
          shared_family_id: string;
          moment_id: string;
          shared_by_parent_id: string;
          shared_at: string;
          removed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          shared_family_id: string;
          moment_id: string;
          shared_by_parent_id: string;
          removed_at?: string | null;
        };
        Update: Partial<{
          removed_at: string | null;
        }>;
        Relationships: [];
      };
      moments: {
        Row: {
          id: string;
          owner_parent_id: string;
          family_id: string;
          title: string | null;
          caption: string | null;
          occurred_on: string;
          visibility: "private" | "shared_family";
          is_favourite: boolean;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          owner_parent_id: string;
          family_id: string;
          title?: string | null;
          caption?: string | null;
          occurred_on: string;
          visibility?: "private" | "shared_family";
          is_favourite?: boolean;
        };
        Update: Partial<{
          title: string | null;
          caption: string | null;
          occurred_on: string;
          is_favourite: boolean;
          deleted_at: string | null;
        }>;
        Relationships: [];
      };
      moment_children: {
        Row: {
          moment_id: string;
          baby_id: string;
          created_at: string;
        };
        Insert: {
          moment_id: string;
          baby_id: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      moment_media: {
        Row: {
          id: string;
          moment_id: string;
          owner_parent_id: string;
          original_path: string | null;
          storage_path: string;
          thumbnail_path: string | null;
          original_filename: string | null;
          media_type: "image";
          mime_type: string;
          size_bytes: number;
          processed_size_bytes: number | null;
          thumbnail_size_bytes: number | null;
          width: number | null;
          height: number | null;
          processing_status: "pending" | "processing" | "ready" | "failed";
          processing_error_code: string | null;
          original_cleanup_required: boolean;
          storage_cleanup_required: boolean;
          processing_started_at: string | null;
          processing_completed_at: string | null;
          sort_order: number;
          created_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          moment_id: string;
          owner_parent_id: string;
          original_path?: string | null;
          storage_path: string;
          thumbnail_path?: string | null;
          original_filename?: string | null;
          media_type?: "image";
          mime_type: string;
          size_bytes?: number;
          processing_status?: "pending" | "processing" | "ready" | "failed";
          sort_order?: number;
          storage_cleanup_required?: boolean;
        };
        Update: Partial<{
          size_bytes: number;
          processed_size_bytes: number | null;
          thumbnail_size_bytes: number | null;
          width: number | null;
          height: number | null;
          processing_status: "pending" | "processing" | "ready" | "failed";
          processing_error_code: string | null;
          original_cleanup_required: boolean;
          storage_cleanup_required: boolean;
          deleted_at: string | null;
        }>;
        Relationships: [];
      };
      moment_tags: {
        Row: {
          id: string;
          owner_parent_id: string | null;
          label: string;
          normalised_label: string;
          is_system: boolean;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          owner_parent_id?: string | null;
          label: string;
          normalised_label: string;
          is_system?: boolean;
        };
        Update: Partial<{
          label: string;
          normalised_label: string;
          deleted_at: string | null;
        }>;
        Relationships: [];
      };
      moment_tag_links: {
        Row: {
          moment_id: string;
          tag_id: string;
          created_at: string;
        };
        Insert: {
          moment_id: string;
          tag_id: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
    };
    Views: {
      map_presence: {
        Row: {
          parent_id: string;
          online_status: boolean;
          app_state: AppState;
          state: AuState;
          suburb_area: string | null;
          approximate_lat: number | null;
          approximate_lng: number | null;
          map_visibility: MapVisibility;
          current_circle_id: string | null;
          last_seen_at: string;
        };
        Relationships: [];
      };
      map_cluster_public: {
        Row: {
          id: string;
          level: "country" | "state" | "suburb_area";
          state: AuState | null;
          suburb_area: string | null;
          online_count: number;
          approximate_lat: number | null;
          approximate_lng: number | null;
          updated_at: string;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_beta_email_allowed: {
        Args: { p_email: string };
        Returns: boolean;
      };
      assign_parent_to_circle: {
        Args: { p_parent_id?: string };
        Returns: Json;
      };
      parent_baby_age_months: {
        Args: { p_parent_id: string };
        Returns: number;
      };
      advance_circle_read_state: {
        Args: { p_circle_id: string; p_message_id: string };
        Returns: Json;
      };
      ensure_circle_daily_prompt: {
        Args: { p_circle_id?: string };
        Returns: Json;
      };
      australian_prompt_date: {
        Args: { p_at?: string };
        Returns: string;
      };
      create_private_moment: {
        Args: {
          p_title?: string | null;
          p_caption?: string | null;
          p_occurred_on: string;
          p_baby_ids?: string[];
          p_tag_ids?: string[];
          p_custom_tag_labels?: string[];
        };
        Returns: Json;
      };
      create_moment_media_upload_slot: {
        Args: {
          p_moment_id: string;
          p_mime_type: string;
          p_original_filename?: string | null;
          p_size_bytes: number;
          p_extension: string;
        };
        Returns: Json;
      };
      finalize_moment_media_upload: {
        Args: {
          p_media_id: string;
          p_size_bytes: number;
          p_width?: number | null;
          p_height?: number | null;
          p_processing_status?: "pending" | "processing" | "ready" | "failed";
        };
        Returns: Json;
      };
      claim_moment_media_processing: {
        Args: { p_media_id: string };
        Returns: Json;
      };
      complete_moment_media_processing: {
        Args: {
          p_media_id: string;
          p_width: number;
          p_height: number;
          p_processed_size_bytes: number;
          p_thumbnail_size_bytes: number;
          p_original_deleted: boolean;
          p_mime_type?: string;
        };
        Returns: Json;
      };
      fail_moment_media_processing: {
        Args: { p_media_id: string; p_error_code: string };
        Returns: Json;
      };
      retry_moment_media_processing: {
        Args: { p_media_id: string };
        Returns: Json;
      };
      moments_owner_owns_moment: {
        Args: { p_moment_id: string };
        Returns: boolean;
      };
      moments_normalise_tag_label: {
        Args: { p_label: string };
        Returns: string;
      };
      moments_parent_media_bytes: {
        Args: { p_parent_id: string };
        Returns: number;
      };
      soft_delete_private_moment: {
        Args: { p_moment_id: string; p_baby_id: string };
        Returns: Json;
      };
      create_shared_family: {
        Args: { p_name: string };
        Returns: Json;
      };
      create_shared_family_invite: {
        Args: { p_shared_family_id: string; p_email: string };
        Returns: Json;
      };
      accept_shared_family_invite: {
        Args: { p_raw_token: string };
        Returns: Json;
      };
      revoke_shared_family_invite: {
        Args: { p_invite_id: string };
        Returns: Json;
      };
      remove_shared_family_member: {
        Args: { p_member_id: string };
        Returns: Json;
      };
      leave_shared_family: {
        Args: { p_shared_family_id: string };
        Returns: Json;
      };
      share_private_moment: {
        Args: { p_shared_family_id: string; p_moment_id: string };
        Returns: Json;
      };
      unshare_private_moment: {
        Args: { p_shared_family_id: string; p_moment_id: string };
        Returns: Json;
      };
      archive_shared_family: {
        Args: { p_shared_family_id: string };
        Returns: Json;
      };
      rename_shared_family: {
        Args: { p_shared_family_id: string; p_name: string };
        Returns: Json;
      };
      shared_album_page: {
        Args: { p_album: string; p_page: number };
        Returns: { id: string; title: string | null; caption: string | null; occurred_on: string; photos: string[] }[];
      };
      shared_family_can_access_moment_media: {
        Args: {
          p_shared_family_id?: string | null;
          p_moment_id?: string | null;
          p_media_id: string;
          p_parent_id?: string | null;
        };
        Returns: boolean;
      };
    };
    Enums: {
      au_state: AuState;
      feeding_method: FeedingMethod;
      baby_event_type: BabyEventType;
      feed_side: FeedSide;
      map_visibility: MapVisibility;
      app_state: AppState;
      circle_type: CircleType;
      circle_status: CircleStatus;
      circle_member_status: CircleMemberStatus;
      moderation_status: ModerationStatus;
      reaction_type: CircleReactionType;
      report_reason: ReportReason;
    };
    CompositeTypes: Record<string, never>;
  };
};
