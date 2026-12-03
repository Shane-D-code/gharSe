"""Initial schema

Revision ID: 001
Revises: 
Create Date: 2024-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID, JSONB, VECTOR
from pgvector.sqlalchemy import Vector

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Enable pgvector extension
    op.execute('CREATE EXTENSION IF NOT EXISTS vector')

    # Create custom types
    op.execute("CREATE TYPE user_role AS ENUM ('CUSTOMER', 'SELLER', 'ADMIN')")
    op.execute("CREATE TYPE seller_verification_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'EXPIRED')")
    op.execute("CREATE TYPE craving_status AS ENUM ('DRAFT', 'POSTED', 'CLUSTERED', 'OFFERS_RECEIVED', 'RESERVED', 'FULFILLED', 'CANCELLED', 'EXPIRED', 'UNMATCHED')")
    op.execute("CREATE TYPE cluster_status AS ENUM ('GATHERING', 'READY', 'CLOSED')")
    op.execute("CREATE TYPE fulfilment_type AS ENUM ('delivery', 'pickup', 'both')")
    op.execute("CREATE TYPE dish_diet AS ENUM ('veg', 'non-veg', 'vegan', 'jain', 'gluten-free')")
    op.execute("CREATE TYPE offer_status AS ENUM ('SUBMITTED', 'OPEN', 'ACCEPTED', 'BATCH_CONFIRMED', 'FULFILLED', 'WITHDRAWN', 'EXPIRED', 'REJECTED', 'CANCELLED')")
    op.execute("CREATE TYPE offer_kind AS ENUM ('daily', 'drop')")
    op.execute("CREATE TYPE food_drop_status AS ENUM ('DRAFT', 'ACTIVE', 'SOLD_OUT', 'EXPIRED', 'CANCELLED')")
    op.execute("CREATE TYPE order_status AS ENUM ('RESERVED', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'READY_FOR_PICKUP', 'FULFILLED', 'CANCELLED', 'REFUNDED')")
    op.execute("CREATE TYPE fulfilment_method AS ENUM ('delivery', 'pickup')")
    op.execute("CREATE TYPE complaint_type AS ENUM ('FOOD_QUALITY', 'HYGIENE', 'MISSING_ITEMS', 'LATE_FULFILMENT', 'SELLER_CANCELLATION', 'OTHER')")
    op.execute("CREATE TYPE complaint_severity AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')")
    op.execute("CREATE TYPE complaint_status AS ENUM ('OPEN', 'IN_REVIEW', 'RESOLVED', 'REJECTED')")
    op.execute("CREATE TYPE notification_type AS ENUM ('CRAVING_MATCHED', 'CRAVING_JOINED', 'OFFER_RECEIVED', 'OFFER_SUBMITTED', 'RESERVATION_CONFIRMED', 'BATCH_CONFIRMED', 'BATCH_CANCELLED', 'ORDER_PREPARING', 'ORDER_READY', 'ORDER_FULFILLED', 'COMPLAINT_UPDATE')")

    # areas table
    op.create_table(
        'areas',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('name', sa.String(100), nullable=False),
        sa.Column('city', sa.String(100), nullable=False, default='Bengaluru'),
        sa.Column('state', sa.String(100), nullable=False, default='Karnataka'),
        sa.Column('latitude', sa.Float(), nullable=True),
        sa.Column('longitude', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_areas_name_city', 'areas', ['name', 'city'], unique=True)

    # users table
    op.create_table(
        'users',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('supabase_user_id', sa.String(255), nullable=False, unique=True),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('email', sa.String(255), nullable=True, unique=True),
        sa.Column('phone', sa.String(50), nullable=True, unique=True),
        sa.Column('role', sa.Enum('CUSTOMER', 'SELLER', 'ADMIN', name='user_role', create_constraint=False), nullable=False, default='CUSTOMER'),
        sa.Column('area_id', UUID(as_uuid=True), sa.ForeignKey('areas.id'), nullable=True),
        sa.Column('dietary_preferences', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('cuisine_preferences', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('consent_flags', JSONB, nullable=False, default=sa.text("'{}'::jsonb")),
        sa.Column('is_active', sa.Boolean(), nullable=False, default=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_users_supabase_user_id', 'users', ['supabase_user_id'])
    op.create_index('ix_users_email', 'users', ['email'])
    op.create_index('ix_users_phone', 'users', ['phone'])
    op.create_index('ix_users_role', 'users', ['role'])

    # sellers table
    op.create_table(
        'sellers',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('user_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False, unique=True),
        sa.Column('kitchen_name', sa.String(255), nullable=False),
        sa.Column('contact', sa.String(255), nullable=False),
        sa.Column('area_id', UUID(as_uuid=True), sa.ForeignKey('areas.id'), nullable=True),
        sa.Column('cuisines', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('daily_capacity', sa.Integer(), nullable=False, default=24),
        sa.Column('service_radius_km', sa.Numeric(5, 2), nullable=False, default=3.0),
        sa.Column('fssai_number', sa.String(100), nullable=True),
        sa.Column('verification_status', sa.Enum('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'EXPIRED', name='seller_verification_status', create_constraint=False), nullable=False, default='PENDING'),
        sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('document_expiry', sa.DateTime(timezone=True), nullable=True),
        sa.Column('hygiene_declaration', sa.Boolean(), nullable=False, default=False),
        sa.Column('rating_average', sa.Numeric(3, 2), nullable=False, default=0.0),
        sa.Column('reliability_score', sa.Numeric(3, 2), nullable=False, default=1.0),
        sa.Column('is_suspended', sa.Boolean(), nullable=False, default=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_sellers_user_id', 'sellers', ['user_id'])
    op.create_index('ix_sellers_verification_status', 'sellers', ['verification_status'])
    op.create_index('ix_sellers_area_id', 'sellers', ['area_id'])

    # seller_documents table
    op.create_table(
        'seller_documents',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('seller_id', UUID(as_uuid=True), sa.ForeignKey('sellers.id'), nullable=False),
        sa.Column('document_type', sa.String(100), nullable=False),
        sa.Column('storage_path', sa.String(500), nullable=False),
        sa.Column('review_status', sa.Enum('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'EXPIRED', name='doc_review_status', create_constraint=False), nullable=False, default='PENDING'),
        sa.Column('reviewed_by', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('rejection_reason', sa.Text(), nullable=True),
        sa.Column('uploaded_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('expiry_date', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_seller_documents_seller_id', 'seller_documents', ['seller_id'])
    op.create_index('ix_seller_documents_review_status', 'seller_documents', ['review_status'])

    # dishes table
    op.create_table(
        'dishes',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('canonical_name', sa.String(255), nullable=False, unique=True),
        sa.Column('aliases', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('cuisine', sa.String(100), nullable=False),
        sa.Column('diet', sa.Enum('veg', 'non-veg', 'vegan', 'jain', 'gluten-free', name='dish_diet', create_constraint=False), nullable=False, default='veg'),
        sa.Column('typical_price_min', sa.Integer(), nullable=True),
        sa.Column('typical_price_max', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_dishes_cuisine', 'dishes', ['cuisine'])
    op.create_index('ix_dishes_diet', 'dishes', ['diet'])

    # cravings table
    op.create_table(
        'cravings',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('customer_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('raw_text', sa.Text(), nullable=False),
        sa.Column('dish_id', UUID(as_uuid=True), sa.ForeignKey('dishes.id'), nullable=True),
        sa.Column('dish_text', sa.String(255), nullable=True),
        sa.Column('cuisine', sa.String(100), nullable=True),
        sa.Column('style', sa.String(100), nullable=True),
        sa.Column('diet', sa.String(50), nullable=True),
        sa.Column('budget_min', sa.Integer(), nullable=True),
        sa.Column('budget_max', sa.Integer(), nullable=True),
        sa.Column('portions', sa.Integer(), nullable=True),
        sa.Column('requested_date', sa.Date(), nullable=True),
        sa.Column('time_from', sa.Time(), nullable=True),
        sa.Column('time_to', sa.Time(), nullable=True),
        sa.Column('fulfilment', sa.String(20), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('parse_confidence', sa.Numeric(3, 2), nullable=False, default=0.0),
        sa.Column('embedding', Vector(384), nullable=True),
        sa.Column('status', sa.Enum('DRAFT', 'POSTED', 'CLUSTERED', 'OFFERS_RECEIVED', 'RESERVED', 'FULFILLED', 'CANCELLED', 'EXPIRED', 'UNMATCHED', name='craving_status', create_constraint=False), nullable=False, default='DRAFT'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_cravings_customer_id', 'cravings', ['customer_id'])
    op.create_index('ix_cravings_dish_id', 'cravings', ['dish_id'])
    op.create_index('ix_cravings_requested_date', 'cravings', ['requested_date'])
    op.create_index('ix_cravings_status', 'cravings', ['status'])
    op.execute('CREATE INDEX ix_cravings_embedding ON cravings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100)')

    # clusters table
    op.create_table(
        'clusters',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('dish_id', UUID(as_uuid=True), sa.ForeignKey('dishes.id'), nullable=False),
        sa.Column('area_id', UUID(as_uuid=True), sa.ForeignKey('areas.id'), nullable=False),
        sa.Column('window_from', sa.DateTime(timezone=True), nullable=False),
        sa.Column('window_to', sa.DateTime(timezone=True), nullable=False),
        sa.Column('budget_p25', sa.Integer(), nullable=True),
        sa.Column('budget_p75', sa.Integer(), nullable=True),
        sa.Column('customer_count', sa.Integer(), nullable=False, default=0),
        sa.Column('total_portions', sa.Integer(), nullable=False, default=0),
        sa.Column('status', sa.Enum('GATHERING', 'READY', 'CLOSED', name='cluster_status', create_constraint=False), nullable=False, default='GATHERING'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_clusters_dish_area_window', 'clusters', ['dish_id', 'area_id', 'window_from'])
    op.create_index('ix_clusters_status', 'clusters', ['status'])

    # cluster_members table
    op.create_table(
        'cluster_members',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('cluster_id', UUID(as_uuid=True), sa.ForeignKey('clusters.id'), nullable=False),
        sa.Column('craving_id', UUID(as_uuid=True), sa.ForeignKey('cravings.id'), nullable=False),
        sa.Column('joined_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_cluster_members_cluster_craving', 'cluster_members', ['cluster_id', 'craving_id'], unique=True)

    # offers table
    op.create_table(
        'offers',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('seller_id', UUID(as_uuid=True), sa.ForeignKey('sellers.id'), nullable=False),
        sa.Column('cluster_id', UUID(as_uuid=True), sa.ForeignKey('clusters.id'), nullable=True),
        sa.Column('craving_id', UUID(as_uuid=True), sa.ForeignKey('cravings.id'), nullable=True),
        sa.Column('price_per_portion', sa.Integer(), nullable=False),
        sa.Column('portions_total', sa.Integer(), nullable=False),
        sa.Column('portions_reserved', sa.Integer(), nullable=False, default=0),
        sa.Column('prep_ready_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('pickup_point', sa.String(500), nullable=True),
        sa.Column('delivery_eligible', sa.Boolean(), nullable=False, default=True),
        sa.Column('ingredients', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('allergens', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('minimum_batch', sa.Integer(), nullable=False, default=1),
        sa.Column('reservation_deadline', sa.DateTime(timezone=True), nullable=False),
        sa.Column('status', sa.Enum('SUBMITTED', 'OPEN', 'ACCEPTED', 'BATCH_CONFIRMED', 'FULFILLED', 'WITHDRAWN', 'EXPIRED', 'REJECTED', 'CANCELLED', name='offer_status', create_constraint=False), nullable=False, default='SUBMITTED'),
        sa.Column('kind', sa.Enum('daily', 'drop', name='offer_kind', create_constraint=False), nullable=False, default='daily'),
        sa.Column('seller_note', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_offers_seller_id', 'offers', ['seller_id'])
    op.create_index('ix_offers_cluster_id', 'offers', ['cluster_id'])
    op.create_index('ix_offers_status', 'offers', ['status'])
    op.create_index('ix_offers_prep_ready_at', 'offers', ['prep_ready_at'])

    # listings table
    op.create_table(
        'listings',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('seller_id', UUID(as_uuid=True), sa.ForeignKey('sellers.id'), nullable=False),
        sa.Column('dish_id', UUID(as_uuid=True), sa.ForeignKey('dishes.id'), nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('price', sa.Integer(), nullable=False),
        sa.Column('photo_url', sa.String(500), nullable=True),
        sa.Column('ingredients', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('allergens', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('daily_quantity', sa.Integer(), nullable=False, default=0),
        sa.Column('active', sa.Boolean(), nullable=False, default=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_listings_seller_id', 'listings', ['seller_id'])
    op.create_index('ix_listings_dish_id', 'listings', ['dish_id'])
    op.create_index('ix_listings_active', 'listings', ['active'])

    # food_drops table
    op.create_table(
        'food_drops',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('seller_id', UUID(as_uuid=True), sa.ForeignKey('sellers.id'), nullable=False),
        sa.Column('listing_id', UUID(as_uuid=True), sa.ForeignKey('listings.id'), nullable=True),
        sa.Column('batch_quantity', sa.Integer(), nullable=False),
        sa.Column('reserved_quantity', sa.Integer(), nullable=False, default=0),
        sa.Column('price', sa.Integer(), nullable=False),
        sa.Column('reservation_deadline', sa.DateTime(timezone=True), nullable=False),
        sa.Column('fulfilment_window_from', sa.DateTime(timezone=True), nullable=False),
        sa.Column('fulfilment_window_to', sa.DateTime(timezone=True), nullable=False),
        sa.Column('minimum_batch', sa.Integer(), nullable=False, default=1),
        sa.Column('status', sa.Enum('DRAFT', 'ACTIVE', 'SOLD_OUT', 'EXPIRED', 'CANCELLED', name='food_drop_status', create_constraint=False), nullable=False, default='DRAFT'),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('cuisine', sa.String(100), nullable=True),
        sa.Column('photo_url', sa.String(500), nullable=True),
        sa.Column('ingredients', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('allergens', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('delivery_eligible', sa.Boolean(), nullable=False, default=True),
        sa.Column('pickup_point', sa.String(500), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_food_drops_seller_id', 'food_drops', ['seller_id'])
    op.create_index('ix_food_drops_status', 'food_drops', ['status'])
    op.create_index('ix_food_drops_reservation_deadline', 'food_drops', ['reservation_deadline'])

    # orders table
    op.create_table(
        'orders',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('customer_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('seller_id', UUID(as_uuid=True), sa.ForeignKey('sellers.id'), nullable=False),
        sa.Column('offer_id', UUID(as_uuid=True), sa.ForeignKey('offers.id'), nullable=True),
        sa.Column('food_drop_id', UUID(as_uuid=True), sa.ForeignKey('food_drops.id'), nullable=True),
        sa.Column('quantity', sa.Integer(), nullable=False, default=1),
        sa.Column('item_amount', sa.Integer(), nullable=False),
        sa.Column('platform_fee', sa.Integer(), nullable=False, default=0),
        sa.Column('delivery_fee', sa.Integer(), nullable=False, default=0),
        sa.Column('total_amount', sa.Integer(), nullable=False),
        sa.Column('fulfilment_method', sa.Enum('delivery', 'pickup', name='fulfilment_method', create_constraint=False), nullable=False),
        sa.Column('pickup_reference', sa.String(50), nullable=True, unique=True),
        sa.Column('status', sa.Enum('RESERVED', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'READY_FOR_PICKUP', 'FULFILLED', 'CANCELLED', 'REFUNDED', name='order_status', create_constraint=False), nullable=False, default='RESERVED'),
        sa.Column('idempotency_key', sa.String(100), nullable=False, unique=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_orders_customer_id', 'orders', ['customer_id'])
    op.create_index('ix_orders_seller_id', 'orders', ['seller_id'])
    op.create_index('ix_orders_offer_id', 'orders', ['offer_id'])
    op.create_index('ix_orders_status', 'orders', ['status'])
    op.create_index('ix_orders_idempotency_key', 'orders', ['idempotency_key'], unique=True)

    # order_events table
    op.create_table(
        'order_events',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('order_id', UUID(as_uuid=True), sa.ForeignKey('orders.id'), nullable=False),
        sa.Column('previous_status', sa.String(50), nullable=True),
        sa.Column('new_status', sa.String(50), nullable=False),
        sa.Column('actor_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('event_time', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('notes', sa.Text(), nullable=True),
    )
    op.create_index('ix_order_events_order_id', 'order_events', ['order_id'])
    op.create_index('ix_order_events_event_time', 'order_events', ['event_time'])

    # reviews table
    op.create_table(
        'reviews',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('order_id', UUID(as_uuid=True), sa.ForeignKey('orders.id'), nullable=False, unique=True),
        sa.Column('customer_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('seller_id', UUID(as_uuid=True), sa.ForeignKey('sellers.id'), nullable=False),
        sa.Column('rating', sa.Integer(), nullable=False),
        sa.Column('tags', JSONB, nullable=False, default=sa.text("'[]'::jsonb")),
        sa.Column('review_text', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_reviews_seller_id', 'reviews', ['seller_id'])
    op.create_index('ix_reviews_customer_id', 'reviews', ['customer_id'])

    # complaints table
    op.create_table(
        'complaints',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('order_id', UUID(as_uuid=True), sa.ForeignKey('orders.id'), nullable=False),
        sa.Column('customer_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('seller_id', UUID(as_uuid=True), sa.ForeignKey('sellers.id'), nullable=False),
        sa.Column('complaint_type', sa.Enum('FOOD_QUALITY', 'HYGIENE', 'MISSING_IT', 'LATE_FULFILMENT', 'SELLER_CANCELLATION', 'OTHER', name='complaint_type', create_constraint=False), nullable=False),
        sa.Column('severity', sa.Enum('LOW', 'MEDIUM', 'HIGH', 'CRITICAL', name='complaint_severity', create_constraint=False), nullable=False, default='MEDIUM'),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('status', sa.Enum('OPEN', 'IN_REVIEW', 'RESOLVED', 'REJECTED', name='complaint_status', create_constraint=False), nullable=False, default='OPEN'),
        sa.Column('resolution', sa.Text(), nullable=True),
        sa.Column('resolved_by', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('resolved_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_complaints_order_id', 'complaints', ['order_id'])
    op.create_index('ix_complaints_seller_id', 'complaints', ['seller_id'])
    op.create_index('ix_complaints_status', 'complaints', ['status'])

    # notifications table
    op.create_table(
        'notifications',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('user_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('notification_type', sa.Enum('CRAVING_MATCHED', 'CRAVING_JOINED', 'OFFER_RECEIVED', 'OFFER_SUBMITTED', 'RESERVATION_CONFIRMED', 'BATCH_CONFIRMED', 'BATCH_CANCELLED', 'ORDER_PREPARING', 'ORDER_READY', 'ORDER_FULFILLED', 'COMPLAINT_UPDATE', name='notification_type', create_constraint=False), nullable=False),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('message', sa.Text(), nullable=False),
        sa.Column('payload', JSONB, nullable=False, default=sa.text("'{}'::jsonb")),
        sa.Column('read', sa.Boolean(), nullable=False, default=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_notifications_user_id', 'notifications', ['user_id'])
    op.create_index('ix_notifications_read', 'notifications', ['read'])

    # forecasts table
    op.create_table(
        'forecasts',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, default=sa.text('gen_random_uuid()')),
        sa.Column('offer_id', UUID(as_uuid=True), sa.ForeignKey('offers.id'), nullable=False, unique=True),
        sa.Column('seller_id', UUID(as_uuid=True), sa.ForeignKey('sellers.id'), nullable=False),
        sa.Column('confirmed', sa.Integer(), nullable=False, default=0),
        sa.Column('pending', sa.Integer(), nullable=False, default=0),
        sa.Column('estimated_extra', sa.Integer(), nullable=False, default=0),
        sa.Column('suggested_quantity', sa.Integer(), nullable=False, default=0),
        sa.Column('range_low', sa.Integer(), nullable=False, default=0),
        sa.Column('range_high', sa.Integer(), nullable=False, default=0),
        sa.Column('confidence', sa.String(20), nullable=False, default='LOW'),
        sa.Column('inputs_json', JSONB, nullable=False, default=sa.text("'{}'::jsonb")),
        sa.Column('accepted_quantity', sa.Integer(), nullable=True),
        sa.Column('accepted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, default=sa.text('now()')),
    )
    op.create_index('ix_forecasts_offer_id', 'forecasts', ['offer_id'])
    op.create_index('ix_forecasts_seller_id', 'forecasts', ['seller_id'])


def downgrade() -> None:
    # Drop tables in reverse order
    op.drop_table('forecasts')
    op.drop_table('notifications')
    op.drop_table('complaints')
    op.drop_table('reviews')
    op.drop_table('order_events')
    op.drop_table('orders')
    op.drop_table('food_drops')
    op.drop_table('listings')
    op.drop_table('offers')
    op.drop_table('cluster_members')
    op.drop_table('clusters')
    op.drop_table('cravings')
    op.drop_table('dishes')
    op.drop_table('seller_documents')
    op.drop_table('sellers')
    op.drop_table('users')
    op.drop_table('areas')

    # Drop enums
    op.execute("DROP TYPE IF EXISTS notification_type")
    op.execute("DROP TYPE IF EXISTS complaint_status")
    op.execute("DROP TYPE IF EXISTS complaint_severity")
    op.execute("DROP TYPE IF EXISTS complaint_type")
    op.execute("DROP TYPE IF EXISTS fulfilment_method")
    op.execute("DROP TYPE IF EXISTS order_status")
    op.execute("DROP TYPE IF EXISTS food_drop_status")
    op.execute("DROP TYPE IF EXISTS offer_kind")
    op.execute("DROP TYPE IF EXISTS offer_status")
    op.execute("DROP TYPE IF EXISTS fulfilment_type")
    op.execute("DROP TYPE IF EXISTS cluster_status")
    op.execute("DROP TYPE IF EXISTS craving_status")
    op.execute("DROP TYPE IF EXISTS dish_diet")
    op.execute("DROP TYPE IF EXISTS seller_verification_status")
    op.execute("DROP TYPE IF EXISTS user_role")

    # Drop extension
    op.execute('DROP EXTENSION IF EXISTS vector')