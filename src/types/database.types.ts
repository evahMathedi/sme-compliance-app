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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          value: string
        }
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string | null
          details: Json | null
          id: number
          ip_address: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          details?: Json | null
          id?: number
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          details?: Json | null
          id?: number
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      checklists: {
        Row: {
          created_at: string | null
          id: string
          items: Json
          summary: string | null
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          items?: Json
          summary?: string | null
          title: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          items?: Json
          summary?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      clauses: {
        Row: {
          body: string
          clause_key: string
          created_at: string | null
          id: string
          intent: string | null
          order_index: number
          project_id: string
          regulation_id: string
          source: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          body: string
          clause_key: string
          created_at?: string | null
          id?: string
          intent?: string | null
          order_index: number
          project_id: string
          regulation_id: string
          source?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          body?: string
          clause_key?: string
          created_at?: string | null
          id?: string
          intent?: string | null
          order_index?: number
          project_id?: string
          regulation_id?: string
          source?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clauses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clauses_regulation_id_fkey"
            columns: ["regulation_id"]
            isOneToOne: false
            referencedRelation: "regulations"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          obligation_id: string | null
          project_id: string
          task_id: string | null
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id?: string
          obligation_id?: string | null
          project_id: string
          task_id?: string | null
          uploaded_by: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string
          id?: string
          obligation_id?: string | null
          project_id?: string
          task_id?: string | null
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "obligations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      global_token_state: {
        Row: {
          global_version: number | null
          id: boolean
          reason: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          global_version?: number | null
          id?: boolean
          reason?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          global_version?: number | null
          id?: boolean
          reason?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_global_updated_by"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      oauth_accounts: {
        Row: {
          created_at: string
          id: string
          provider: string
          provider_user_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          provider: string
          provider_user_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          provider?: string
          provider_user_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "oauth_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      obligations: {
        Row: {
          clause_id: string
          created_at: string
          description: string | null
          due_date: string | null
          expected_outcome: string | null
          id: string
          owner_id: string
          priority: Database["public"]["Enums"]["obligation_priority"]
          project_id: string
          responsible_role: string | null
          status: Database["public"]["Enums"]["obligation_status"]
          title: string
          updated_at: string
        }
        Insert: {
          clause_id: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          expected_outcome?: string | null
          id?: string
          owner_id: string
          priority?: Database["public"]["Enums"]["obligation_priority"]
          project_id: string
          responsible_role?: string | null
          status?: Database["public"]["Enums"]["obligation_status"]
          title: string
          updated_at?: string
        }
        Update: {
          clause_id?: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          expected_outcome?: string | null
          id?: string
          owner_id?: string
          priority?: Database["public"]["Enums"]["obligation_priority"]
          project_id?: string
          responsible_role?: string | null
          status?: Database["public"]["Enums"]["obligation_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "obligations_clause_id_fkey"
            columns: ["clause_id"]
            isOneToOne: false
            referencedRelation: "clauses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obligations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obligations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      permission_audit: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string | null
          details: Json | null
          id: number
        }
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string | null
          details?: Json | null
          id?: number
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string | null
          details?: Json | null
          id?: number
        }
        Relationships: [
          {
            foreignKeyName: "permission_audit_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      permissions: {
        Row: {
          description: string | null
          id: number
          key: string
        }
        Insert: {
          description?: string | null
          id?: number
          key: string
        }
        Update: {
          description?: string | null
          id?: number
          key?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          email: string | null
          full_name: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      project_activity_log: {
        Row: {
          created_at: string
          details: Json | null
          event_type: string
          id: string
          message: string
          project_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          details?: Json | null
          event_type: string
          id?: string
          message: string
          project_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          details?: Json | null
          event_type?: string
          id?: string
          message?: string
          project_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_activity_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_activity_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      project_regulation_raw_text: {
        Row: {
          created_at: string
          id: string
          project_id: string
          raw_text: string
          regulation_id: string
          source_url: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          raw_text: string
          regulation_id: string
          source_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          raw_text?: string
          regulation_id?: string
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_regulation_raw_text_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_regulation_raw_text_regulation_id_fkey"
            columns: ["regulation_id"]
            isOneToOne: false
            referencedRelation: "regulations"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          archived: boolean
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          owner_id: string
          regulation_id: string
          regulation_key: Database["public"]["Enums"]["regulation_key_enum"]
          started_at: string | null
          status: Database["public"]["Enums"]["project_status_enum"]
          updated_at: string
        }
        Insert: {
          archived?: boolean
          completed_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          owner_id: string
          regulation_id: string
          regulation_key?: Database["public"]["Enums"]["regulation_key_enum"]
          started_at?: string | null
          status?: Database["public"]["Enums"]["project_status_enum"]
          updated_at?: string
        }
        Update: {
          archived?: boolean
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          owner_id?: string
          regulation_id?: string
          regulation_key?: Database["public"]["Enums"]["regulation_key_enum"]
          started_at?: string | null
          status?: Database["public"]["Enums"]["project_status_enum"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_owner_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_regulation_fk"
            columns: ["regulation_id"]
            isOneToOne: false
            referencedRelation: "regulations"
            referencedColumns: ["id"]
          },
        ]
      }
      refresh_tokens: {
        Row: {
          expires_at: string
          id: string
          ip: unknown
          issued_at: string
          revoked_at: string | null
          token_hash: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          expires_at: string
          id?: string
          ip?: unknown
          issued_at?: string
          revoked_at?: string | null
          token_hash: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          expires_at?: string
          id?: string
          ip?: unknown
          issued_at?: string
          revoked_at?: string | null
          token_hash?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "refresh_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      regulations: {
        Row: {
          created_at: string
          id: string
          jurisdiction: string
          key: string
          key_normalized: string | null
          name: string
          slug: string | null
          source_url: string | null
          version: string
        }
        Insert: {
          created_at?: string
          id?: string
          jurisdiction: string
          key: string
          key_normalized?: string | null
          name: string
          slug?: string | null
          source_url?: string | null
          version: string
        }
        Update: {
          created_at?: string
          id?: string
          jurisdiction?: string
          key?: string
          key_normalized?: string | null
          name?: string
          slug?: string | null
          source_url?: string | null
          version?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          id: number
          permission_id: number
          role_id: string
        }
        Insert: {
          id?: number
          permission_id: number
          role_id: string
        }
        Update: {
          id?: number
          permission_id?: number
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assignee_id: string
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          obligation_id: string
          project_id: string
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        Insert: {
          assignee_id: string
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          obligation_id: string
          project_id: string
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          obligation_id?: string
          project_id?: string
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "obligations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      todos: {
        Row: {
          completed: boolean | null
          created_at: string
          id: number
          title: string | null
        }
        Insert: {
          completed?: boolean | null
          created_at?: string
          id?: number
          title?: string | null
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          id?: number
          title?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_by: string | null
          created_at: string | null
          role_id: string
          role_version: number | null
          user_id: string
        }
        Insert: {
          assigned_by?: string | null
          created_at?: string | null
          role_id: string
          role_version?: number | null
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string | null
          role_id?: string
          role_version?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      users: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          email_verified: boolean
          id: string
          name: string | null
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          email_verified?: boolean
          id: string
          name?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          email_verified?: boolean
          id?: string
          name?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      view_user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          email: string | null
          role_description: string | null
          role_name: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "view_user_roles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Functions: {
      archive_project: {
        Args: { p_id: string; p_user_id: string }
        Returns: {
          archived: boolean
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          owner_id: string
          regulation_id: string
          regulation_key: Database["public"]["Enums"]["regulation_key_enum"]
          started_at: string | null
          status: Database["public"]["Enums"]["project_status_enum"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "projects"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      bulk_toggle_item: {
        Args: { checklist_id: string; done: boolean }
        Returns: {
          created_at: string | null
          id: string
          items: Json
          summary: string | null
          title: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "checklists"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      bytea_to_text: { Args: { data: string }; Returns: string }
      can_manage_role_permissions: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      create_project: {
        Args: {
          p_description?: string
          p_name: string
          p_regulation_id: string
          p_status?: Database["public"]["Enums"]["project_status_enum"]
          p_user_id: string
        }
        Returns: {
          archived: boolean
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          owner_id: string
          regulation_id: string
          regulation_key: Database["public"]["Enums"]["regulation_key_enum"]
          started_at: string | null
          status: Database["public"]["Enums"]["project_status_enum"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "projects"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_task: {
        Args: {
          p_assignee_id?: string
          p_description?: string
          p_due_date?: string
          p_obligation_id: string
          p_title: string
          p_user_id?: string
        }
        Returns: {
          assignee_id: string
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          obligation_id: string
          project_id: string
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "tasks"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      enum_range: { Args: { enum_type: string }; Returns: string[] }
      generate_baseline_clauses: {
        Args: { p_regulation_id: string }
        Returns: {
          body: string
          clause_key: string
          intent: string
          order_index: number
          title: string
        }[]
      }
      generate_baseline_obligations: {
        Args: { p_project_id: string; p_user_id: string }
        Returns: undefined
      }
      generate_project_clauses: {
        Args: { p_project_id: string; p_user_id: string }
        Returns: {
          body: string
          clause_key: string
          created_at: string | null
          id: string
          intent: string | null
          order_index: number
          project_id: string
          regulation_id: string
          source: string | null
          title: string | null
          updated_at: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "clauses"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_project_activity: {
        Args: { p_project_id: string; p_user_id: string }
        Returns: {
          created_at: string
          details: Json | null
          event_type: string
          id: string
          message: string
          project_id: string
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "project_activity_log"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_project_by_id: {
        Args: { p_id: string; p_user_id: string }
        Returns: {
          archived: boolean
          completed_at: string
          created_at: string
          created_by: string
          description: string
          id: string
          name: string
          owner_email: string
          regulation_id: string
          regulation_key: Database["public"]["Enums"]["regulation_key_enum"]
          started_at: string
          status: Database["public"]["Enums"]["project_status_enum"]
          updated_at: string
        }[]
      }
      get_project_regulation: {
        Args: { p_project_id: string; p_user_id: string }
        Returns: {
          created_at: string
          id: string
          jurisdiction: string
          key: string
          key_normalized: string | null
          name: string
          slug: string | null
          source_url: string | null
          version: string
        }
        SetofOptions: {
          from: "*"
          to: "regulations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_project_regulation_raw_text: {
        Args: { p_project_id: string; p_user_id: string }
        Returns: {
          created_at: string
          id: string
          project_id: string
          raw_text: string
          regulation_id: string
          source_url: string | null
        }
        SetofOptions: {
          from: "*"
          to: "project_regulation_raw_text"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_user_projects: {
        Args: { p_user_id: string }
        Returns: {
          archived: boolean
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          owner_id: string
          regulation_id: string
          regulation_key: Database["public"]["Enums"]["regulation_key_enum"]
          started_at: string | null
          status: Database["public"]["Enums"]["project_status_enum"]
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "projects"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_user_role: { Args: never; Returns: Json }
      http: {
        Args: { request: Database["public"]["CompositeTypes"]["http_request"] }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "http_request"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_delete:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_get:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_head: {
        Args: { uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_header: {
        Args: { field: string; value: string }
        Returns: Database["public"]["CompositeTypes"]["http_header"]
        SetofOptions: {
          from: "*"
          to: "http_header"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_list_curlopt: {
        Args: never
        Returns: {
          curlopt: string
          value: string
        }[]
      }
      http_patch: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_post:
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_put: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_reset_curlopt: { Args: never; Returns: boolean }
      http_set_curlopt: {
        Args: { curlopt: string; value: string }
        Returns: boolean
      }
      is_admin: { Args: { p_user_id: string }; Returns: boolean }
      link_evidence: {
        Args: {
          p_file_name: string
          p_file_path: string
          p_file_size: number
          p_file_type: string
          p_obligation_id?: string
          p_project_id: string
          p_task_id?: string
          p_uploaded_by?: string
        }
        Returns: {
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          obligation_id: string | null
          project_id: string
          task_id: string | null
          uploaded_by: string
        }
        SetofOptions: {
          from: "*"
          to: "evidence"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      parse_project_regulation_clauses: {
        Args: { p_project_id: string; p_regulation_id: string }
        Returns: number
      }
      save_project_regulation_raw_text: {
        Args: {
          p_project_id: string
          p_raw_text: string
          p_regulation_id: string
          p_source_url: string
        }
        Returns: {
          created_at: string
          id: string
          project_id: string
          raw_text: string
          regulation_id: string
          source_url: string | null
        }
        SetofOptions: {
          from: "*"
          to: "project_regulation_raw_text"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      sync_user_metadata_to_supabase: {
        Args: { user_id: string }
        Returns: undefined
      }
      text_to_bytea: { Args: { data: string }; Returns: string }
      unarchive_project: {
        Args: { p_id: string; p_user_id: string }
        Returns: {
          archived: boolean
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          owner_id: string
          regulation_id: string
          regulation_key: Database["public"]["Enums"]["regulation_key_enum"]
          started_at: string | null
          status: Database["public"]["Enums"]["project_status_enum"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "projects"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_project: {
        Args: {
          p_description?: string
          p_id: string
          p_name?: string
          p_regulation_id?: string
          p_status?: Database["public"]["Enums"]["project_status_enum"]
          p_user_id: string
        }
        Returns: {
          archived: boolean
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          owner_id: string
          regulation_id: string
          regulation_key: Database["public"]["Enums"]["regulation_key_enum"]
          started_at: string | null
          status: Database["public"]["Enums"]["project_status_enum"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "projects"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      urlencode:
        | { Args: { data: Json }; Returns: string }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
    }
    Enums: {
      modal_tone_enum: "danger" | "warning" | "info" | "success"
      obligation_priority: "low" | "medium" | "high" | "critical"
      obligation_status:
        | "needs_action"
        | "in_progress"
        | "evidence_missing"
        | "needs_review"
        | "satisfied"
        | "not_applicable"
      project_status: "not_started" | "in_progress" | "complete"
      project_status_enum: "not_started" | "in_progress" | "complete"
      regulation_enum: "GDPR" | "ISO27001" | "HIPAA" | "SOC2"
      regulation_key_enum: "GDPR" | "ISO_27001" | "SOC2" | "HIPAA" | "PCI_DSS"
      task_status: "todo" | "in_progress" | "review" | "done"
    }
    CompositeTypes: {
      http_header: {
        field: string | null
        value: string | null
      }
      http_request: {
        method: unknown
        uri: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content_type: string | null
        content: string | null
      }
      http_response: {
        status: number | null
        content_type: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content: string | null
      }
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      modal_tone_enum: ["danger", "warning", "info", "success"],
      obligation_priority: ["low", "medium", "high", "critical"],
      obligation_status: [
        "needs_action",
        "in_progress",
        "evidence_missing",
        "needs_review",
        "satisfied",
        "not_applicable",
      ],
      project_status: ["not_started", "in_progress", "complete"],
      project_status_enum: ["not_started", "in_progress", "complete"],
      regulation_enum: ["GDPR", "ISO27001", "HIPAA", "SOC2"],
      regulation_key_enum: ["GDPR", "ISO_27001", "SOC2", "HIPAA", "PCI_DSS"],
      task_status: ["todo", "in_progress", "review", "done"],
    },
  },
} as const
