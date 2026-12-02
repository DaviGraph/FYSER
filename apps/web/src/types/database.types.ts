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
  public: {
    Tables: {
      addresses: {
        Row: {
          address_line: string
          city: string
          created_at: string
          id: string
          is_default: boolean
          label: string | null
          landmark: string | null
          phone: string
          recipient_name: string
          state: string
          user_id: string
        }
        Insert: {
          address_line: string
          city: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          landmark?: string | null
          phone: string
          recipient_name: string
          state: string
          user_id?: string
        }
        Update: {
          address_line?: string
          city?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          landmark?: string | null
          phone?: string
          recipient_name?: string
          state?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      advert_requests: {
        Row: {
          admin_note: string | null
          created_at: string
          id: string
          message: string | null
          product_id: string | null
          requested_end: string | null
          requested_start: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          seller_id: string
          status: string
          title: string
        }
        Insert: {
          admin_note?: string | null
          created_at?: string
          id?: string
          message?: string | null
          product_id?: string | null
          requested_end?: string | null
          requested_start?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seller_id: string
          status?: string
          title: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          id?: string
          message?: string | null
          product_id?: string | null
          requested_end?: string | null
          requested_start?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seller_id?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "advert_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advert_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advert_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advert_requests_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "advert_requests_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          target_id: string | null
          target_type: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          buyer_id: string
          buyer_last_read_at: string | null
          created_at: string
          id: string
          last_message_at: string
          product_id: string | null
          seller_id: string
          seller_last_read_at: string | null
        }
        Insert: {
          buyer_id: string
          buyer_last_read_at?: string | null
          created_at?: string
          id?: string
          last_message_at?: string
          product_id?: string | null
          seller_id: string
          seller_last_read_at?: string | null
        }
        Update: {
          buyer_id?: string
          buyer_last_read_at?: string | null
          created_at?: string
          id?: string
          last_message_at?: string
          product_id?: string | null
          seller_id?: string
          seller_last_read_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "conversations_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          image_path_snapshot: string | null
          line_total_kobo: number
          order_id: string
          product_id: string | null
          quantity: number
          title_snapshot: string
          unit_price_kobo: number
        }
        Insert: {
          id?: string
          image_path_snapshot?: string | null
          line_total_kobo: number
          order_id: string
          product_id?: string | null
          quantity: number
          title_snapshot: string
          unit_price_kobo: number
        }
        Update: {
          id?: string
          image_path_snapshot?: string | null
          line_total_kobo?: number
          order_id?: string
          product_id?: string | null
          quantity?: number
          title_snapshot?: string
          unit_price_kobo?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          actor_id: string | null
          created_at: string
          from_status: string | null
          id: string
          note: string | null
          order_id: string
          to_status: string
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string | null
          order_id: string
          to_status: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string | null
          order_id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address_line: string
          buyer_id: string
          city: string
          courier_name: string | null
          created_at: string
          delivered_at: string | null
          delivery_fee_kobo: number
          fee_bps_snapshot: number
          id: string
          landmark: string | null
          order_number: string
          paid_at: string | null
          payment_id: string | null
          phone: string
          placed_at: string
          recipient_name: string
          reserved_until: string | null
          seller_id: string
          service_fee_kobo: number
          shipped_at: string | null
          state: string
          status: string
          subtotal_kobo: number
          total_kobo: number
          tracking_note: string | null
          updated_at: string
        }
        Insert: {
          address_line: string
          buyer_id: string
          city: string
          courier_name?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_fee_kobo?: number
          fee_bps_snapshot?: number
          id?: string
          landmark?: string | null
          order_number?: string
          paid_at?: string | null
          payment_id?: string | null
          phone: string
          placed_at?: string
          recipient_name: string
          reserved_until?: string | null
          seller_id: string
          service_fee_kobo?: number
          shipped_at?: string | null
          state: string
          status?: string
          subtotal_kobo: number
          total_kobo: number
          tracking_note?: string | null
          updated_at?: string
        }
        Update: {
          address_line?: string
          buyer_id?: string
          city?: string
          courier_name?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_fee_kobo?: number
          fee_bps_snapshot?: number
          id?: string
          landmark?: string | null
          order_number?: string
          paid_at?: string | null
          payment_id?: string | null
          phone?: string
          placed_at?: string
          recipient_name?: string
          reserved_until?: string | null
          seller_id?: string
          service_fee_kobo?: number
          shipped_at?: string | null
          state?: string
          status?: string
          subtotal_kobo?: number
          total_kobo?: number
          tracking_note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_events: {
        Row: {
          created_at: string
          error: string | null
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          provider_event_id: string | null
          signature_valid: boolean
        }
        Insert: {
          created_at?: string
          error?: string | null
          event_type: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
          provider_event_id?: string | null
          signature_valid: boolean
        }
        Update: {
          created_at?: string
          error?: string | null
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          provider_event_id?: string | null
          signature_valid?: boolean
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_kobo: number
          buyer_id: string
          created_at: string
          currency: string
          id: string
          paid_at: string | null
          provider: string
          reference: string
          status: string
          updated_at: string
        }
        Insert: {
          amount_kobo?: number
          buyer_id: string
          created_at?: string
          currency?: string
          id?: string
          paid_at?: string | null
          provider?: string
          reference: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_kobo?: number
          buyer_id?: string
          created_at?: string
          currency?: string
          id?: string
          paid_at?: string | null
          provider?: string
          reference?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          is_public: boolean
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        Insert: {
          is_public?: boolean
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          is_public?: boolean
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "platform_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          product_id: string
          sort_order: number
          storage_path: string
        }
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          product_id: string
          sort_order?: number
          storage_path: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          product_id?: string
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string
          condition: string
          created_at: string
          description: string
          id: string
          is_featured: boolean
          location_city: string
          location_state: string
          price_kobo: number
          published_at: string | null
          removal_reason: string | null
          search_vector: unknown
          seller_id: string
          status: string
          stock_quantity: number
          title: string
          updated_at: string
        }
        Insert: {
          category_id: string
          condition: string
          created_at?: string
          description: string
          id?: string
          is_featured?: boolean
          location_city: string
          location_state: string
          price_kobo: number
          published_at?: string | null
          removal_reason?: string | null
          search_vector?: never
          seller_id: string
          status?: string
          stock_quantity?: number
          title: string
          updated_at?: string
        }
        Update: {
          category_id?: string
          condition?: string
          created_at?: string
          description?: string
          id?: string
          is_featured?: boolean
          location_city?: string
          location_state?: string
          price_kobo?: number
          published_at?: string | null
          removal_reason?: string | null
          search_vector?: never
          seller_id?: string
          status?: string
          stock_quantity?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          city: string | null
          created_at: string
          full_name: string | null
          id: string
          is_suspended: boolean
          phone: string | null
          state: string | null
          suspension_reason: string | null
          updated_at: string
        }
        Insert: {
          avatar_path?: string | null
          city?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          is_suspended?: boolean
          phone?: string | null
          state?: string | null
          suspension_reason?: string | null
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          city?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          is_suspended?: boolean
          phone?: string | null
          state?: string | null
          suspension_reason?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string
          resolution_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          target_id: string
          target_type: string
        }
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_id?: string
          resolution_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          resolution_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_id?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          order_item_id: string
          product_id: string | null
          rating: number
          reviewer_id: string
          seller_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          order_item_id: string
          product_id?: string | null
          rating: number
          reviewer_id: string
          seller_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          order_item_id?: string
          product_id?: string | null
          rating?: number
          reviewer_id?: string
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: true
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_business_details: {
        Row: {
          business_address: string | null
          contact_person: string | null
          created_at: string
          document_path: string | null
          rc_number: string | null
          registered_name: string | null
          rejection_reason: string | null
          seller_id: string
          tin: string | null
          updated_at: string
        }
        Insert: {
          business_address?: string | null
          contact_person?: string | null
          created_at?: string
          document_path?: string | null
          rc_number?: string | null
          registered_name?: string | null
          rejection_reason?: string | null
          seller_id: string
          tin?: string | null
          updated_at?: string
        }
        Update: {
          business_address?: string | null
          contact_person?: string | null
          created_at?: string
          document_path?: string | null
          rc_number?: string | null
          registered_name?: string | null
          rejection_reason?: string | null
          seller_id?: string
          tin?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_business_details_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: true
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "seller_business_details_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: true
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_profiles: {
        Row: {
          bio: string | null
          city: string
          created_at: string
          id: string
          is_featured: boolean
          logo_path: string | null
          seller_type: string
          state: string
          status: string
          store_name: string
          store_slug: string
          updated_at: string
          verification_status: string
        }
        Insert: {
          bio?: string | null
          city: string
          created_at?: string
          id: string
          is_featured?: boolean
          logo_path?: string | null
          seller_type: string
          state: string
          status?: string
          store_name: string
          store_slug: string
          updated_at?: string
          verification_status?: string
        }
        Update: {
          bio?: string | null
          city?: string
          created_at?: string
          id?: string
          is_featured?: boolean
          logo_path?: string | null
          seller_type?: string
          state?: string
          status?: string
          store_name?: string
          store_slug?: string
          updated_at?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      wishlist_items: {
        Row: {
          created_at: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlist_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlist_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_products: {
        Row: {
          category_id: string | null
          category_name: string | null
          category_slug: string | null
          condition: string | null
          created_at: string | null
          description: string | null
          id: string | null
          image_paths: string[] | null
          is_featured: boolean | null
          location_city: string | null
          location_state: string | null
          logo_path: string | null
          price_kobo: number | null
          published_at: string | null
          search_vector: unknown
          seller_city: string | null
          seller_id: string | null
          seller_state: string | null
          seller_type: string | null
          stock_quantity: number | null
          store_name: string | null
          store_slug: string | null
          title: string | null
          verification_status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string | null
          product_id: string | null
          rating: number | null
          reviewer_name: string | null
          seller_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_sellers: {
        Row: {
          bio: string | null
          city: string | null
          created_at: string | null
          is_featured: boolean | null
          logo_path: string | null
          seller_id: string | null
          seller_type: string | null
          state: string | null
          store_name: string | null
          store_slug: string | null
          verification_status: string | null
        }
        Insert: {
          bio?: string | null
          city?: string | null
          created_at?: string | null
          is_featured?: boolean | null
          logo_path?: string | null
          seller_id?: string | null
          seller_type?: string | null
          state?: string | null
          store_name?: string | null
          store_slug?: string | null
          verification_status?: string | null
        }
        Update: {
          bio?: string | null
          city?: string | null
          created_at?: string | null
          is_featured?: boolean | null
          logo_path?: string | null
          seller_id?: string | null
          seller_type?: string | null
          state?: string | null
          store_name?: string | null
          store_slug?: string | null
          verification_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_profiles_id_fkey"
            columns: ["seller_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_ratings: {
        Row: {
          avg_rating: number | null
          review_count: number | null
          seller_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_sellers"
            referencedColumns: ["seller_id"]
          },
          {
            foreignKeyName: "reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_resolve_report: {
        Args: { p_notes?: string; p_report_id: string; p_status: string }
        Returns: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string
          resolution_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          target_id: string
          target_type: string
        }
      }
      admin_review_advert_request: {
        Args: { p_decision: string; p_id: string; p_note?: string }
        Returns: {
          admin_note: string | null
          created_at: string
          id: string
          message: string | null
          product_id: string | null
          requested_end: string | null
          requested_start: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          seller_id: string
          status: string
          title: string
        }
      }
      admin_set_order_status: {
        Args: { p_note?: string; p_order_id: string; p_status: string }
        Returns: {
          address_line: string
          buyer_id: string
          city: string
          courier_name: string | null
          created_at: string
          delivered_at: string | null
          delivery_fee_kobo: number
          fee_bps_snapshot: number
          id: string
          landmark: string | null
          order_number: string
          paid_at: string | null
          payment_id: string | null
          phone: string
          placed_at: string
          recipient_name: string
          reserved_until: string | null
          seller_id: string
          service_fee_kobo: number
          shipped_at: string | null
          state: string
          status: string
          subtotal_kobo: number
          total_kobo: number
          tracking_note: string | null
          updated_at: string
        }
      }
      admin_set_product_moderation: {
        Args: {
          p_is_featured?: boolean
          p_product_id: string
          p_reason?: string
          p_status?: string
        }
        Returns: {
          category_id: string
          condition: string
          created_at: string
          description: string
          id: string
          is_featured: boolean
          location_city: string
          location_state: string
          price_kobo: number
          published_at: string | null
          removal_reason: string | null
          search_vector: unknown
          seller_id: string
          status: string
          stock_quantity: number
          title: string
          updated_at: string
        }
      }
      admin_set_seller_moderation: {
        Args: {
          p_is_featured?: boolean
          p_rejection_reason?: string
          p_seller_id: string
          p_status?: string
          p_verification_status?: string
        }
        Returns: {
          bio: string | null
          city: string
          created_at: string
          id: string
          is_featured: boolean
          logo_path: string | null
          seller_type: string
          state: string
          status: string
          store_name: string
          store_slug: string
          updated_at: string
          verification_status: string
        }
      }
      admin_set_user_role: {
        Args: { p_grant?: boolean; p_role: string; p_user_id: string }
        Returns: undefined
      }
      admin_set_user_suspension: {
        Args: { p_reason?: string; p_suspend: boolean; p_user_id: string }
        Returns: {
          avatar_path: string | null
          city: string | null
          created_at: string
          full_name: string | null
          id: string
          is_suspended: boolean
          phone: string | null
          state: string | null
          suspension_reason: string | null
          updated_at: string
        }
      }
      archive_product: {
        Args: { p_product_id: string }
        Returns: {
          category_id: string
          condition: string
          created_at: string
          description: string
          id: string
          is_featured: boolean
          location_city: string
          location_state: string
          price_kobo: number
          published_at: string | null
          removal_reason: string | null
          search_vector: unknown
          seller_id: string
          status: string
          stock_quantity: number
          title: string
          updated_at: string
        }
      }
      become_seller: {
        Args: {
          p_bio?: string
          p_city: string
          p_rc_number?: string
          p_registered_name?: string
          p_seller_type: string
          p_state: string
          p_store_name: string
          p_store_slug: string
        }
        Returns: {
          bio: string | null
          city: string
          created_at: string
          id: string
          is_featured: boolean
          logo_path: string | null
          seller_type: string
          state: string
          status: string
          store_name: string
          store_slug: string
          updated_at: string
          verification_status: string
        }
      }
      buyer_cancel_order: {
        Args: { p_order_id: string }
        Returns: {
          address_line: string
          buyer_id: string
          city: string
          courier_name: string | null
          created_at: string
          delivered_at: string | null
          delivery_fee_kobo: number
          fee_bps_snapshot: number
          id: string
          landmark: string | null
          order_number: string
          paid_at: string | null
          payment_id: string | null
          phone: string
          placed_at: string
          recipient_name: string
          reserved_until: string | null
          seller_id: string
          service_fee_kobo: number
          shipped_at: string | null
          state: string
          status: string
          subtotal_kobo: number
          total_kobo: number
          tracking_note: string | null
          updated_at: string
        }
      }
      buyer_confirm_delivery: {
        Args: { p_order_id: string }
        Returns: {
          address_line: string
          buyer_id: string
          city: string
          courier_name: string | null
          created_at: string
          delivered_at: string | null
          delivery_fee_kobo: number
          fee_bps_snapshot: number
          id: string
          landmark: string | null
          order_number: string
          paid_at: string | null
          payment_id: string | null
          phone: string
          placed_at: string
          recipient_name: string
          reserved_until: string | null
          seller_id: string
          service_fee_kobo: number
          shipped_at: string | null
          state: string
          status: string
          subtotal_kobo: number
          total_kobo: number
          tracking_note: string | null
          updated_at: string
        }
      }
      confirm_payment: {
        Args: { p_amount_kobo: number; p_reference: string }
        Returns: Json
      }
      create_checkout: {
        Args: {
          p_address: string
          p_city: string
          p_items: Json
          p_landmark?: string
          p_phone: string
          p_recipient_name: string
          p_state: string
        }
        Returns: Json
      }
      create_review: {
        Args: { p_comment?: string; p_order_item_id: string; p_rating: number }
        Returns: {
          comment: string | null
          created_at: string
          id: string
          order_item_id: string
          product_id: string | null
          rating: number
          reviewer_id: string
          seller_id: string
        }
      }
      expire_unpaid_orders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_confirmed_email: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_active_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_seller_visible: { Args: { p_seller_id: string }; Returns: boolean }
      mark_conversation_read: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      mark_notifications_read: {
        Args: { p_ids?: string[] }
        Returns: undefined
      }
      mark_payment_failed: { Args: { p_reference: string }; Returns: undefined }
      my_conversations: { Args: Record<PropertyKey, never>; Returns: Json }
      notify: {
        Args: {
          p_body?: string
          p_link?: string
          p_title: string
          p_type: string
          p_user: string
        }
        Returns: undefined
      }
      publish_product: {
        Args: { p_product_id: string }
        Returns: {
          category_id: string
          condition: string
          created_at: string
          description: string
          id: string
          is_featured: boolean
          location_city: string
          location_state: string
          price_kobo: number
          published_at: string | null
          removal_reason: string | null
          search_vector: unknown
          seller_id: string
          status: string
          stock_quantity: number
          title: string
          updated_at: string
        }
      }
      release_order_stock: { Args: { p_order_id: string }; Returns: undefined }
      search_products: {
        Args: {
          p_category_slug?: string
          p_condition?: string[]
          p_limit?: number
          p_max_price_kobo?: number
          p_min_price_kobo?: number
          p_offset?: number
          p_query?: string
          p_seller_type?: string
          p_sort?: string
          p_state?: string
        }
        Returns: Json
      }
      seller_update_order_status: {
        Args: {
          p_courier?: string
          p_order_id: string
          p_status: string
          p_tracking?: string
        }
        Returns: {
          address_line: string
          buyer_id: string
          city: string
          courier_name: string | null
          created_at: string
          delivered_at: string | null
          delivery_fee_kobo: number
          fee_bps_snapshot: number
          id: string
          landmark: string | null
          order_number: string
          paid_at: string | null
          payment_id: string | null
          phone: string
          placed_at: string
          recipient_name: string
          reserved_until: string | null
          seller_id: string
          service_fee_kobo: number
          shipped_at: string | null
          state: string
          status: string
          subtotal_kobo: number
          total_kobo: number
          tracking_note: string | null
          updated_at: string
        }
      }
      send_message: {
        Args: { p_body: string; p_conversation_id: string }
        Returns: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
      }
      set_order_status: {
        Args: {
          p_actor: string
          p_new: string
          p_note?: string
          p_order_id: string
        }
        Returns: {
          address_line: string
          buyer_id: string
          city: string
          courier_name: string | null
          created_at: string
          delivered_at: string | null
          delivery_fee_kobo: number
          fee_bps_snapshot: number
          id: string
          landmark: string | null
          order_number: string
          paid_at: string | null
          payment_id: string | null
          phone: string
          placed_at: string
          recipient_name: string
          reserved_until: string | null
          seller_id: string
          service_fee_kobo: number
          shipped_at: string | null
          state: string
          status: string
          subtotal_kobo: number
          total_kobo: number
          tracking_note: string | null
          updated_at: string
        }
      }
      start_conversation: { Args: { p_product_id: string }; Returns: string }
      submit_advert_request: {
        Args: {
          p_end?: string
          p_message?: string
          p_product_id?: string
          p_start?: string
          p_title: string
        }
        Returns: {
          admin_note: string | null
          created_at: string
          id: string
          message: string | null
          product_id: string | null
          requested_end: string | null
          requested_start: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          seller_id: string
          status: string
          title: string
        }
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

export type Category = Database['public']['Tables']['categories']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type ProductImage = Database['public']['Tables']['product_images']['Row'];
export type SellerProfile = Database['public']['Tables']['seller_profiles']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type UserRole = Database['public']['Tables']['user_roles']['Row'];
export type Address = Database['public']['Tables']['addresses']['Row'];
export type Order = Database['public']['Tables']['orders']['Row'];
export type OrderItem = Database['public']['Tables']['order_items']['Row'];
export type OrderStatusHistory =
  Database['public']['Tables']['order_status_history']['Row'];
export type NotificationRow =
  Database['public']['Tables']['notifications']['Row'];
export type AdvertRequest =
  Database['public']['Tables']['advert_requests']['Row'];

export type PublicProduct =
  Database['public']['Views']['public_products']['Row'];
export type PublicSeller = Database['public']['Views']['public_sellers']['Row'];
export type PublicReview = Database['public']['Views']['public_reviews']['Row'];
export type SellerRating = Database['public']['Views']['seller_ratings']['Row'];

export interface SearchProductsResponse {
  items: PublicProduct[];
  total: number;
}
