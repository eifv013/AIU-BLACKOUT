-- 2026-12-03 TEST -> LIVE 서버 동기화 (사용자 승인: TEST 전체를 라이브로)

SET LOCAL check_function_bodies = off;

SET LOCAL lock_timeout = '10s';

CREATE TABLE public.aiu_tactical_module_accounts (
  user_id uuid NOT NULL,
  slot_count integer DEFAULT 3 NOT NULL,
  revision bigint DEFAULT 0 NOT NULL,
  CONSTRAINT aiu_tactical_module_accounts_pkey PRIMARY KEY (user_id),
  CONSTRAINT aiu_tactical_module_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_tactical_module_accounts_revision_check CHECK (revision >= 0),
  CONSTRAINT aiu_tactical_module_accounts_slot_count_check CHECK (slot_count >= 3 AND slot_count <= 8)
);
CREATE TABLE public.aiu_tactical_module_inventory (
  user_id uuid NOT NULL,
  module_id text NOT NULL,
  level integer DEFAULT 1 NOT NULL,
  equipped_slot integer,
  CONSTRAINT aiu_tactical_module_inventory_user_id_equipped_slot_key UNIQUE (user_id, equipped_slot),
  CONSTRAINT aiu_tactical_module_inventory_pkey PRIMARY KEY (user_id, module_id),
  CONSTRAINT aiu_tactical_module_inventory_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.aiu_tactical_module_accounts(user_id) ON DELETE CASCADE,
  CONSTRAINT aiu_tactical_module_inventory_equipped_slot_check CHECK (equipped_slot >= 1 AND equipped_slot <= 8),
  CONSTRAINT aiu_tactical_module_inventory_level_check CHECK (level >= 1 AND level <= 10),
  CONSTRAINT aiu_tactical_module_inventory_module_id_check CHECK (module_id = ANY (ARRAY['fire'::text, 'crit'::text, 'critpower'::text, 'pierce'::text, 'health'::text, 'armor'::text, 'heal'::text, 'barrier'::text, 'cool'::text, 'range'::text, 'duration'::text, 'velocity'::text, 'speed'::text, 'magnet'::text, 'evade'::text, 'slowres'::text, 'xp'::text, 'credit'::text, 'core'::text, 'mastery'::text, 'boss'::text, 'elite'::text, 'shield'::text, 'artifact'::text]))
);
CREATE TABLE public.aiu_field_supply_offers (
  offer_id text NOT NULL,
  name text NOT NULL,
  price integer NOT NULL,
  sort integer NOT NULL,
  active boolean DEFAULT true NOT NULL,
  CONSTRAINT aiu_field_supply_offers_pkey PRIMARY KEY (offer_id),
  CONSTRAINT aiu_field_supply_offers_offer_id_check CHECK (offer_id ~ '^[a-z]{2,16}$'::text),
  CONSTRAINT aiu_field_supply_offers_price_check CHECK (price >= 1 AND price <= 1000)
);
CREATE TABLE public.aiu_field_supply_purchases (
  run_id uuid NOT NULL,
  user_id uuid NOT NULL,
  request_id uuid NOT NULL,
  offer_id text NOT NULL,
  price integer NOT NULL,
  claimed_earned integer NOT NULL,
  spent_after integer NOT NULL,
  seconds integer NOT NULL,
  kills integer NOT NULL,
  bosses integer NOT NULL,
  level integer NOT NULL,
  run_credits bigint NOT NULL,
  server_elapsed numeric NOT NULL,
  created_at timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT aiu_field_supply_purchases_user_id_request_id_key UNIQUE (user_id, request_id),
  CONSTRAINT aiu_field_supply_purchases_pkey PRIMARY KEY (run_id, offer_id),
  CONSTRAINT aiu_field_supply_purchases_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.aiu_field_supply_offers(offer_id),
  CONSTRAINT aiu_field_supply_purchases_run_id_fkey FOREIGN KEY (run_id) REFERENCES public.aiu_run_audit(run_id) ON DELETE CASCADE,
  CONSTRAINT aiu_field_supply_purchases_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_field_supply_purchases_bosses_check CHECK (bosses >= 0),
  CONSTRAINT aiu_field_supply_purchases_check CHECK (spent_after > 0 AND spent_after <= claimed_earned),
  CONSTRAINT aiu_field_supply_purchases_claimed_earned_check CHECK (claimed_earned >= 0),
  CONSTRAINT aiu_field_supply_purchases_kills_check CHECK (kills >= 0),
  CONSTRAINT aiu_field_supply_purchases_level_check CHECK (level >= 1),
  CONSTRAINT aiu_field_supply_purchases_price_check CHECK (price > 0),
  CONSTRAINT aiu_field_supply_purchases_run_credits_check CHECK (run_credits >= 0),
  CONSTRAINT aiu_field_supply_purchases_seconds_check CHECK (seconds >= 0 AND seconds <= 604800)
);
CREATE TABLE public.aiu_combat_checkpoints (
  run_id uuid NOT NULL,
  user_id uuid NOT NULL,
  seq integer NOT NULL,
  session_epoch integer NOT NULL,
  seconds integer NOT NULL,
  kills integer NOT NULL,
  bosses integer NOT NULL,
  level integer NOT NULL,
  run_credits bigint NOT NULL,
  extra_cores integer NOT NULL,
  server_elapsed numeric NOT NULL,
  created_at timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT aiu_combat_checkpoints_pkey PRIMARY KEY (run_id, seq),
  CONSTRAINT aiu_combat_checkpoints_run_id_fkey FOREIGN KEY (run_id) REFERENCES public.aiu_run_audit(run_id) ON DELETE CASCADE,
  CONSTRAINT aiu_combat_checkpoints_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_combat_checkpoints_check CHECK (bosses >= 0 AND bosses <= kills),
  CONSTRAINT aiu_combat_checkpoints_check1 CHECK (extra_cores >= 0 AND extra_cores <= bosses),
  CONSTRAINT aiu_combat_checkpoints_kills_check CHECK (kills >= 0),
  CONSTRAINT aiu_combat_checkpoints_level_check CHECK (level >= 1),
  CONSTRAINT aiu_combat_checkpoints_run_credits_check CHECK (run_credits >= 0),
  CONSTRAINT aiu_combat_checkpoints_seconds_check CHECK (seconds >= 0 AND seconds <= 604800),
  CONSTRAINT aiu_combat_checkpoints_seq_check CHECK (seq >= 1 AND seq <= 2000),
  CONSTRAINT aiu_combat_checkpoints_session_epoch_check CHECK (session_epoch >= 0)
);
CREATE TABLE public.aiu_combat_recovery_receipts (
  run_id uuid NOT NULL,
  user_id uuid NOT NULL,
  outcome text NOT NULL,
  checkpoint_seq integer,
  checkpoint jsonb,
  expected_version bigint NOT NULL,
  recovered_at timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT aiu_combat_recovery_receipts_pkey PRIMARY KEY (run_id),
  CONSTRAINT aiu_combat_recovery_receipts_run_id_fkey FOREIGN KEY (run_id) REFERENCES public.aiu_run_audit(run_id) ON DELETE CASCADE,
  CONSTRAINT aiu_combat_recovery_receipts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_combat_recovery_receipts_check CHECK ((outcome = 'no_checkpoint'::text) = (checkpoint_seq IS NULL)),
  CONSTRAINT aiu_combat_recovery_receipts_outcome_check CHECK (outcome = ANY (ARRAY['settled'::text, 'no_checkpoint'::text, 'flagged'::text]))
);
CREATE TABLE public.aiu_combat_run_sessions (
  run_id uuid NOT NULL,
  user_id uuid NOT NULL,
  epoch integer DEFAULT 0 NOT NULL,
  resume_count integer DEFAULT 0 NOT NULL,
  last_resumed_at timestamp with time zone,
  CONSTRAINT aiu_combat_run_sessions_pkey PRIMARY KEY (run_id),
  CONSTRAINT aiu_combat_run_sessions_run_id_fkey FOREIGN KEY (run_id) REFERENCES public.aiu_run_audit(run_id) ON DELETE CASCADE,
  CONSTRAINT aiu_combat_run_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_combat_run_sessions_epoch_check CHECK (epoch >= 0),
  CONSTRAINT aiu_combat_run_sessions_resume_count_check CHECK (resume_count >= 0)
);
CREATE TABLE public.aiu_personnel_slot_capacity (
  user_id uuid NOT NULL,
  capacity integer DEFAULT 2 NOT NULL,
  CONSTRAINT aiu_personnel_slot_capacity_pkey PRIMARY KEY (user_id),
  CONSTRAINT aiu_personnel_slot_capacity_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_personnel_slot_capacity_capacity_check CHECK (capacity >= 2 AND capacity <= 5)
);
CREATE TABLE public.aiu_personnel_slot_receipts (
  user_id uuid NOT NULL,
  request_id uuid NOT NULL,
  action text NOT NULL,
  target_slot integer NOT NULL,
  old_save_version bigint NOT NULL,
  new_save_version bigint NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT aiu_personnel_slot_receipts_pkey PRIMARY KEY (user_id, request_id),
  CONSTRAINT aiu_personnel_slot_receipts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_personnel_slot_receipts_action_check CHECK (action = ANY (ARRAY['start'::text, 'claim'::text, 'purchase'::text])),
  CONSTRAINT aiu_personnel_slot_receipts_check CHECK (new_save_version = (old_save_version + 1)),
  CONSTRAINT aiu_personnel_slot_receipts_old_save_version_check CHECK (old_save_version >= 0),
  CONSTRAINT aiu_personnel_slot_receipts_target_slot_check CHECK (target_slot >= 3 AND target_slot <= 5)
);
CREATE TABLE public.aiu_personnel_slot_research (
  user_id uuid NOT NULL,
  target_slot integer NOT NULL,
  started_at timestamp with time zone DEFAULT now() NOT NULL,
  completes_at timestamp with time zone NOT NULL,
  CONSTRAINT aiu_personnel_slot_research_pkey PRIMARY KEY (user_id),
  CONSTRAINT aiu_personnel_slot_research_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_personnel_slot_research_check CHECK (completes_at > started_at),
  CONSTRAINT aiu_personnel_slot_research_target_slot_check CHECK (target_slot >= 3 AND target_slot <= 5)
);
CREATE TABLE public.aiu_personnel_trait_acceleration_receipts (
  user_id uuid NOT NULL,
  request_id uuid NOT NULL,
  agent_id text NOT NULL,
  trait_id text NOT NULL,
  method text NOT NULL,
  old_version bigint NOT NULL,
  new_version bigint NOT NULL,
  completes_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT aiu_personnel_trait_acceleration_receipts_pkey PRIMARY KEY (user_id, request_id),
  CONSTRAINT aiu_personnel_trait_acceleration_receipts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_personnel_trait_acceleration_receipts_agent_id_check CHECK (length(agent_id) >= 1 AND length(agent_id) <= 80),
  CONSTRAINT aiu_personnel_trait_acceleration_receipts_check CHECK (new_version = (old_version + 1)),
  CONSTRAINT aiu_personnel_trait_acceleration_receipts_method_check CHECK (method = ANY (ARRAY['credit'::text, '1'::text, '3'::text, '8'::text, '24'::text])),
  CONSTRAINT aiu_personnel_trait_acceleration_receipts_old_version_check CHECK (old_version >= 0),
  CONSTRAINT aiu_personnel_trait_acceleration_receipts_trait_id_check CHECK (trait_id ~ '^[0-2]-[0-4]$'::text)
);
CREATE TABLE public.aiu_personnel_trait_boost_receipts (
  user_id uuid NOT NULL,
  request_id uuid NOT NULL,
  agent_id text NOT NULL,
  trait_id text NOT NULL,
  rate integer NOT NULL,
  cost integer NOT NULL,
  old_version bigint NOT NULL,
  new_version bigint NOT NULL,
  boost_until timestamp with time zone NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT aiu_personnel_trait_boost_receipts_pkey PRIMARY KEY (user_id, request_id),
  CONSTRAINT aiu_personnel_trait_boost_receipts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_personnel_trait_boost_receipts_agent_id_check CHECK (length(agent_id) >= 1 AND length(agent_id) <= 80),
  CONSTRAINT aiu_personnel_trait_boost_receipts_check CHECK (rate = 2 AND cost = 20 OR rate = 3 AND cost = 50 OR rate = 5 AND cost = 100),
  CONSTRAINT aiu_personnel_trait_boost_receipts_check1 CHECK (new_version = (old_version + 1)),
  CONSTRAINT aiu_personnel_trait_boost_receipts_old_version_check CHECK (old_version >= 0),
  CONSTRAINT aiu_personnel_trait_boost_receipts_rate_check CHECK (rate = ANY (ARRAY[2, 3, 5])),
  CONSTRAINT aiu_personnel_trait_boost_receipts_trait_id_check CHECK (trait_id ~ '^[0-2]-[0-4]$'::text)
);
CREATE TABLE public.aiu_personnel_trait_levels (
  user_id uuid NOT NULL,
  agent_id text NOT NULL,
  trait_id text NOT NULL,
  level smallint NOT NULL,
  CONSTRAINT aiu_personnel_trait_levels_pkey PRIMARY KEY (user_id, agent_id, trait_id),
  CONSTRAINT aiu_personnel_trait_levels_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_personnel_trait_levels_agent_id_check CHECK (length(agent_id) >= 1 AND length(agent_id) <= 80),
  CONSTRAINT aiu_personnel_trait_levels_level_check CHECK (level >= 1 AND level <= 3),
  CONSTRAINT aiu_personnel_trait_levels_trait_id_check CHECK (trait_id ~ '^[0-2]-[0-4]$'::text)
);
CREATE TABLE public.aiu_personnel_trait_receipts (
  user_id uuid NOT NULL,
  request_id uuid NOT NULL,
  action text NOT NULL,
  agent_id text NOT NULL,
  trait_id text NOT NULL,
  old_version bigint NOT NULL,
  new_version bigint NOT NULL,
  level smallint NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT aiu_personnel_trait_receipts_pkey PRIMARY KEY (user_id, request_id),
  CONSTRAINT aiu_personnel_trait_receipts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_personnel_trait_receipts_action_check CHECK (action = ANY (ARRAY['start'::text, 'claim'::text])),
  CONSTRAINT aiu_personnel_trait_receipts_agent_id_check CHECK (length(agent_id) >= 1 AND length(agent_id) <= 80),
  CONSTRAINT aiu_personnel_trait_receipts_check CHECK (new_version = (old_version + 1)),
  CONSTRAINT aiu_personnel_trait_receipts_level_check CHECK (level >= 0 AND level <= 3),
  CONSTRAINT aiu_personnel_trait_receipts_old_version_check CHECK (old_version >= 0),
  CONSTRAINT aiu_personnel_trait_receipts_trait_id_check CHECK (trait_id ~ '^[0-2]-[0-4]$'::text)
);
CREATE TABLE public.aiu_personnel_trait_research (
  user_id uuid NOT NULL,
  agent_id text NOT NULL,
  trait_id text NOT NULL,
  target_level smallint NOT NULL,
  started_at timestamp with time zone NOT NULL,
  completes_at timestamp with time zone NOT NULL,
  boost_rate integer,
  boost_updated timestamp with time zone,
  boost_until timestamp with time zone,
  CONSTRAINT aiu_personnel_trait_research_pkey PRIMARY KEY (user_id, agent_id, trait_id),
  CONSTRAINT aiu_personnel_trait_research_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT aiu_personnel_trait_research_agent_id_check CHECK (length(agent_id) >= 1 AND length(agent_id) <= 80),
  CONSTRAINT aiu_personnel_trait_research_check CHECK (completes_at > started_at),
  CONSTRAINT aiu_personnel_trait_research_target_level_check CHECK (target_level >= 1 AND target_level <= 3),
  CONSTRAINT aiu_personnel_trait_research_trait_id_check CHECK (trait_id ~ '^[0-2]-[0-4]$'::text),
  CONSTRAINT personnel_trait_boost_valid CHECK (boost_rate IS NULL AND boost_updated IS NULL AND boost_until IS NULL OR boost_rate IS NOT NULL AND (boost_rate = ANY (ARRAY[2, 3, 5])) AND boost_updated IS NOT NULL AND boost_until IS NOT NULL AND boost_until >= boost_updated)
);
CREATE TABLE public.aiu_personnel_v2_test_accounts (
  user_id uuid NOT NULL,
  CONSTRAINT aiu_personnel_v2_test_accounts_pkey PRIMARY KEY (user_id),
  CONSTRAINT aiu_personnel_v2_test_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);


ALTER TABLE public.aiu_tactical_module_accounts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_tactical_module_accounts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_tactical_module_accounts TO service_role;

ALTER TABLE public.aiu_tactical_module_inventory ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_tactical_module_inventory FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_tactical_module_inventory TO service_role;

ALTER TABLE public.aiu_field_supply_offers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_field_supply_offers FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_field_supply_offers TO service_role;

ALTER TABLE public.aiu_field_supply_purchases ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_field_supply_purchases FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_field_supply_purchases TO service_role;

ALTER TABLE public.aiu_combat_checkpoints ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_combat_checkpoints FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_combat_checkpoints TO service_role;

ALTER TABLE public.aiu_combat_recovery_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_combat_recovery_receipts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_combat_recovery_receipts TO service_role;

ALTER TABLE public.aiu_combat_run_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_combat_run_sessions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_combat_run_sessions TO service_role;

ALTER TABLE public.aiu_personnel_slot_capacity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_slot_capacity FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_slot_capacity TO service_role;

ALTER TABLE public.aiu_personnel_slot_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_slot_receipts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_slot_receipts TO service_role;

ALTER TABLE public.aiu_personnel_slot_research ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_slot_research FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_slot_research TO service_role;

ALTER TABLE public.aiu_personnel_trait_acceleration_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_trait_acceleration_receipts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_trait_acceleration_receipts TO service_role;

ALTER TABLE public.aiu_personnel_trait_boost_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_trait_boost_receipts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_trait_boost_receipts TO service_role;

ALTER TABLE public.aiu_personnel_trait_levels ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_trait_levels FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_trait_levels TO service_role;

ALTER TABLE public.aiu_personnel_trait_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_trait_receipts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_trait_receipts TO service_role;

ALTER TABLE public.aiu_personnel_trait_research ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_trait_research FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_trait_research TO service_role;

ALTER TABLE public.aiu_personnel_v2_test_accounts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_personnel_v2_test_accounts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.aiu_personnel_v2_test_accounts TO service_role;

ALTER TABLE public.aiu_combat_supply_receipts ADD COLUMN personnel_levels jsonb DEFAULT '{}'::jsonb NOT NULL;

INSERT INTO public.aiu_field_supply_offers(offer_id,name,price,sort,active) VALUES
('med','응급 처치 세트',12,1,true),('drone','회수 드론',10,2,true),('cell','과부하 셀',18,3,true),('ration','전투 식량',20,4,true),
('boost','기동 부스터',22,5,true),('intel','전술 분석 자료',25,6,true),('plating','현장 장갑판',30,7,true),('fire','화력 지원',35,8,true);

CREATE OR REPLACE FUNCTION public.aiu_admin_accounts(p_search text DEFAULT ''::text, p_role text DEFAULT 'all'::text, p_limit integer DEFAULT 30, p_offset integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_actor uuid;

    v_search text;

    v_total bigint;

    v_accounts jsonb;

BEGIN

    v_actor :=
        public.aiu_require_admin_access(false);


    IF p_role IS NULL

       OR p_role NOT IN (
           'all',
           'player',
           'tester',
           'admin'
       )

       OR p_limit IS NULL

       OR p_limit NOT BETWEEN 1 AND 100

       OR p_offset IS NULL

       OR p_offset NOT BETWEEN 0 AND 1000000

       OR char_length(coalesce(p_search, '')) > 254

    THEN

        RAISE EXCEPTION
            'Invalid account search request';

    END IF;


    v_search :=
        lower(btrim(coalesce(p_search, '')));


    WITH matched AS (

        SELECT

            u.id AS user_id,

            u.email,
            i.personnel_id,
            i.nickname,

            u.created_at,

            u.last_sign_in_at,

            r.role,

            r.ranking_excluded,

            r.ranking_exclusion_reason,

            r.role_assigned_at,

            s.save_version,

            s.game_version,

            s.updated_at AS save_updated_at,

            s.user_id IS NOT NULL
                AS production_save_exists,

            t.user_id IS NOT NULL
                AS test_save_exists,

            a.user_id IS NOT NULL
                AS combat_server_enabled

        FROM auth.users AS u

        JOIN public.aiu_account_roles AS r
            ON r.user_id = u.id

        LEFT JOIN public.aiu_personnel_identity AS i ON i.user_id = u.id
        LEFT JOIN public.player_saves AS s
            ON s.user_id = u.id

        LEFT JOIN public.aiu_test_saves AS t
            ON t.user_id = u.id

        LEFT JOIN public.aiu_combat_server_activation AS a
            ON a.user_id = u.id

        WHERE

            (
                p_role = 'all'
                OR r.role = p_role
            )

            AND

            (

                v_search = ''
                OR lower(coalesce(i.personnel_id::text,'')) = v_search
                OR lower(coalesce(i.nickname,'')) = v_search

                OR strpos(
                    lower(u.id::text),
                    v_search
                ) > 0

                OR strpos(
                    lower(coalesce(u.email, '')),
                    v_search
                ) > 0

            )

    ),

    paged AS (

        SELECT *

        FROM matched

        ORDER BY created_at DESC, user_id

        LIMIT p_limit

        OFFSET p_offset

    )

    SELECT

        (SELECT COUNT(*) FROM matched),

        coalesce(

            (

                SELECT jsonb_agg(

                    to_jsonb(p)

                    ORDER BY
                        p.created_at DESC,
                        p.user_id

                )

                FROM paged AS p

            ),

            '[]'::jsonb

        )

    INTO v_total, v_accounts;


    RETURN jsonb_build_object(

        'success', true,

        'total', v_total,

        'limit', p_limit,

        'offset', p_offset,

        'accounts', v_accounts

    );

END;

$function$;

REVOKE ALL ON FUNCTION public.aiu_admin_accounts(p_search text, p_role text, p_limit integer, p_offset integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_admin_accounts(p_search text, p_role text, p_limit integer, p_offset integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.aiu_admin_review_queue()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE result jsonb;
BEGIN
 PERFORM public.aiu_require_admin_access(false);
 WITH latest AS (SELECT DISTINCT ON (run_id) run_id,review_status FROM public.aiu_combat_reviews ORDER BY run_id,created_at DESC,id DESC),
 pending AS (SELECT r.user_id,r.run_id,coalesce(l.review_status,'flagged') AS reason, r.flags FROM public.aiu_run_audit r LEFT JOIN latest l ON l.run_id=r.run_id WHERE l.review_status IN ('investigation_required','recovery_requested') OR (l.run_id IS NULL AND (r.status='flagged' OR cardinality(r.flags)>0))),
 grouped AS (SELECT user_id,count(*) AS pending_count, count(*) FILTER(WHERE cardinality(flags)>0) AS validation_count, count(*) FILTER(WHERE reason='recovery_requested') AS recovery_count FROM pending GROUP BY user_id)
 SELECT jsonb_build_object('success',true,'total',count(*),'accounts',coalesce(jsonb_agg(jsonb_build_object('user_id',g.user_id,'nickname',i.nickname,'personnel_id',i.personnel_id,'email',u.email,'pending_count',g.pending_count,'recovery_count',g.recovery_count,'validation_count',g.validation_count) ORDER BY g.pending_count DESC,g.user_id),'[]'::jsonb)) INTO result FROM grouped g LEFT JOIN public.aiu_personnel_identity i ON i.user_id=g.user_id LEFT JOIN auth.users u ON u.id=g.user_id;
 RETURN result;
END $function$;

REVOKE ALL ON FUNCTION public.aiu_admin_review_queue() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_admin_review_queue() TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_admin_review_queue() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_admin_wallet_amount_check()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE result jsonb;
BEGIN
 PERFORM public.aiu_require_admin_access(false);
 WITH evidence AS (
 SELECT user_id,old_save_version ov,new_save_version nv,jsonb_build_object('credits',credits,'cores',cores,'alloy',alloy,'tacticalData',data,'residualCore',residual,'prisms',prisms) expected,NULL::jsonb wb,NULL::jsonb wa FROM public.aiu_combat_settlement_receipts
 UNION ALL SELECT user_id,old_save_version,new_save_version,NULL,wallet_before,wallet_after FROM public.aiu_growth_request_receipts
 UNION ALL SELECT user_id,old_save_version,new_save_version,NULL,wallet_before,wallet_after FROM public.aiu_supply_mission_request_receipts
 UNION ALL SELECT target_user_id,(result_data->>'old_save_version')::bigint,(result_data->>'new_save_version')::bigint,(SELECT jsonb_object_agg(k,CASE WHEN k=result_data->>'currency' THEN result_data->'delta' ELSE '0'::jsonb END) FROM unnest(ARRAY['credits','cores','alloy','tacticalData','residualCore','prisms']) k),NULL,NULL FROM public.aiu_admin_action_logs WHERE action='adjust_wallet' AND jsonb_typeof(result_data->'old_save_version')='number' AND jsonb_typeof(result_data->'new_save_version')='number'
 ), compared AS (
 SELECT l.entry_id,l.user_id,count(e.user_id) candidates,bool_and(CASE WHEN e.expected IS NOT NULL THEN e.expected=l.delta WHEN e.wb IS NOT NULL AND e.wa IS NOT NULL THEN (SELECT bool_and(CASE WHEN jsonb_typeof(e.wb->k)='number' AND jsonb_typeof(e.wa->k)='number' AND jsonb_typeof(l.delta->k)='number' THEN (e.wa->>k)::numeric-(e.wb->>k)::numeric=(l.delta->>k)::numeric ELSE false END) FROM unnest(ARRAY['credits','cores','alloy','tacticalData','residualCore','prisms']) k) ELSE false END) matches
 FROM public.aiu_wallet_ledger l LEFT JOIN evidence e ON e.user_id=l.user_id AND e.ov=l.old_version AND e.nv=l.new_version GROUP BY l.entry_id,l.user_id
 )
 SELECT jsonb_build_object('success',true,'total',count(*),'matched',count(*) FILTER(WHERE candidates=1 AND matches),'mismatch',count(*) FILTER(WHERE candidates=1 AND NOT matches),'unmatched',count(*) FILTER(WHERE candidates=0),'ambiguous',count(*) FILTER(WHERE candidates>1),'accounts',coalesce(jsonb_agg(DISTINCT user_id) FILTER(WHERE candidates=1 AND NOT matches),'[]'::jsonb)) INTO result FROM compared;
 RETURN result;
END $function$;

REVOKE ALL ON FUNCTION public.aiu_admin_wallet_amount_check() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_amount_check() TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_amount_check() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_admin_wallet_integrity()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE result jsonb;
BEGIN
 PERFORM public.aiu_require_admin_access(false);
 WITH latest AS (SELECT DISTINCT ON(user_id) user_id,after_wallet,new_version FROM public.aiu_wallet_ledger ORDER BY user_id,entry_id DESC),
 checked AS (SELECT s.user_id,l.user_id IS NOT NULL AS covered, l.user_id IS NOT NULL AND l.after_wallet IS DISTINCT FROM public.aiu_wallet_snapshot(s.save_data) AS mismatch FROM public.player_saves s LEFT JOIN latest l ON l.user_id=s.user_id)
 SELECT jsonb_build_object('success',true,'total',count(*),'covered',count(*) FILTER(WHERE covered),'uncovered',count(*) FILTER(WHERE NOT covered),'mismatch_count',count(*) FILTER(WHERE mismatch),'accounts',coalesce(jsonb_agg(jsonb_build_object('user_id',c.user_id,'nickname',i.nickname,'personnel_id',i.personnel_id,'email',u.email)) FILTER(WHERE mismatch),'[]'::jsonb)) INTO result FROM checked c LEFT JOIN public.aiu_personnel_identity i ON i.user_id=c.user_id LEFT JOIN auth.users u ON u.id=c.user_id;
 RETURN result;
END $function$;

REVOKE ALL ON FUNCTION public.aiu_admin_wallet_integrity() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_integrity() TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_integrity() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_admin_wallet_provenance()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE result jsonb;
BEGIN
 PERFORM public.aiu_require_admin_access(false);
 WITH evidence AS (
 SELECT user_id,old_save_version ov,new_save_version nv,'combat' source FROM public.aiu_combat_settlement_receipts
 UNION ALL SELECT user_id,old_save_version,new_save_version,'growth' FROM public.aiu_growth_request_receipts
 UNION ALL SELECT user_id,old_save_version,new_save_version,CASE request_kind WHEN 'mission' THEN 'mission' WHEN 'shop' THEN 'shop' ELSE 'other' END FROM public.aiu_supply_mission_request_receipts
 UNION ALL SELECT target_user_id,(result_data->>'old_save_version')::bigint,(result_data->>'new_save_version')::bigint,'admin' FROM public.aiu_admin_action_logs WHERE action='adjust_wallet' AND jsonb_typeof(result_data->'old_save_version')='number' AND jsonb_typeof(result_data->'new_save_version')='number'
 ), matched AS (
 SELECT l.entry_id,CASE WHEN count(e.source)=1 THEN min(e.source) WHEN count(e.source)>1 THEN 'ambiguous' ELSE 'unmatched' END source
 FROM public.aiu_wallet_ledger l LEFT JOIN evidence e ON e.user_id=l.user_id AND e.ov=l.old_version AND e.nv=l.new_version
 WHERE EXISTS(SELECT 1 FROM jsonb_each(l.delta) d WHERE CASE WHEN jsonb_typeof(d.value)='number' THEN (d.value::text)::numeric>0 ELSE false END)
 GROUP BY l.entry_id
 ), counts AS (SELECT source,count(*) n FROM matched GROUP BY source)
 SELECT jsonb_build_object('success',true,'total',coalesce(sum(n),0),'counts',coalesce(jsonb_object_agg(source,n),'{}'::jsonb)) INTO result FROM counts;
 RETURN result;
END $function$;

REVOKE ALL ON FUNCTION public.aiu_admin_wallet_provenance() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_provenance() TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_provenance() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_combat_checkpoint_json(c aiu_combat_checkpoints)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
    SELECT CASE WHEN c.run_id IS NULL THEN NULL ELSE jsonb_build_object(
        'seq', c.seq, 'epoch', c.session_epoch, 'seconds', c.seconds, 'kills', c.kills, 'bosses', c.bosses,
        'level', c.level, 'run_credits', c.run_credits, 'extra_cores', c.extra_cores,
        'server_elapsed', round(c.server_elapsed, 3), 'saved_at', c.created_at) END
$function$;

REVOKE ALL ON FUNCTION public.aiu_combat_checkpoint_json(c aiu_combat_checkpoints) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_combat_checkpoint_json(c aiu_combat_checkpoints) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_combat_checkpoint_latest(p_run uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid := auth.uid(); r public.aiu_run_audit%ROWTYPE; cp public.aiu_combat_checkpoints%ROWTYPE;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_run IS NULL THEN RAISE EXCEPTION 'Invalid combat session'; END IF;
    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    SELECT * INTO cp FROM public.aiu_combat_checkpoints WHERE run_id = p_run ORDER BY seq DESC LIMIT 1;
    RETURN jsonb_build_object(
        'success', true, 'run_id', p_run, 'status', r.status,
        'open', r.status = 'open' AND r.finished_at IS NULL,
        'epoch', coalesce((SELECT epoch FROM public.aiu_combat_run_sessions WHERE run_id = p_run), 0),
        'checkpoint_count', coalesce(cp.seq, 0),
        'checkpoint', public.aiu_combat_checkpoint_json(cp));
END $function$;

REVOKE ALL ON FUNCTION public.aiu_combat_checkpoint_latest(p_run uuid) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_combat_checkpoint_latest(p_run uuid) TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_combat_checkpoint_latest(p_run uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_combat_checkpoint_save(p_run uuid, p_epoch integer, p_seq integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint, p_extra_cores integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    u        uuid := auth.uid();
    r        public.aiu_run_audit%ROWTYPE;
    snap     public.aiu_combat_run_snapshots%ROWTYPE;
    prev     public.aiu_combat_checkpoints%ROWTYPE;
    same     public.aiu_combat_checkpoints%ROWTYPE;
    cp       public.aiu_combat_checkpoints%ROWTYPE;
    v_epoch  integer;
    v_elapsed numeric;
    v_boss_cap integer;
    v_credit_cap bigint;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF num_nulls(p_run, p_epoch, p_seq, p_seconds, p_kills, p_bosses, p_level, p_run_credits, p_extra_cores) > 0
       OR p_epoch < 0 OR p_seq NOT BETWEEN 1 AND 2000
       OR p_seconds NOT BETWEEN 0 AND 604800 OR p_kills < 0 OR p_bosses < 0 OR p_bosses > p_kills
       OR p_level < 1 OR p_run_credits < 0 OR p_extra_cores < 0 OR p_extra_cores > p_bosses THEN
        RAISE EXCEPTION 'Invalid checkpoint request';
    END IF;

    PERFORM pg_advisory_xact_lock(hashtextextended(u::text, 401));
    IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    SELECT * INTO snap FROM public.aiu_combat_run_snapshots WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Server-managed combat required'; END IF;

    SELECT * INTO same FROM public.aiu_combat_checkpoints WHERE run_id = p_run AND seq = p_seq;
    IF FOUND THEN
        IF (same.session_epoch, same.seconds, same.kills, same.bosses, same.level, same.run_credits, same.extra_cores)
           IS DISTINCT FROM (p_epoch, p_seconds, p_kills, p_bosses, p_level, p_run_credits, p_extra_cores) THEN
            RAISE EXCEPTION 'Checkpoint sequence conflict';
        END IF;
        RETURN jsonb_build_object('success', true, 'duplicate', true, 'run_id', p_run,
                                  'checkpoint', public.aiu_combat_checkpoint_json(same));
    END IF;

    IF r.status IS DISTINCT FROM 'open' OR r.finished_at IS NOT NULL THEN
        RAISE EXCEPTION 'Combat session is not open';
    END IF;

    SELECT coalesce((SELECT epoch FROM public.aiu_combat_run_sessions WHERE run_id = p_run), 0) INTO v_epoch;
    IF p_epoch <> v_epoch THEN RAISE EXCEPTION 'Combat session superseded'; END IF;

    SELECT * INTO prev FROM public.aiu_combat_checkpoints WHERE run_id = p_run ORDER BY seq DESC LIMIT 1;
    IF p_seq <> coalesce(prev.seq, 0) + 1 THEN RAISE EXCEPTION 'Checkpoint sequence gap'; END IF;

    IF prev.run_id IS NOT NULL AND (
           p_seconds <= prev.seconds OR p_kills < prev.kills OR p_bosses < prev.bosses
        OR p_level < prev.level OR p_run_credits < prev.run_credits OR p_extra_cores < prev.extra_cores) THEN
        RAISE EXCEPTION 'Checkpoint regression';
    END IF;

    v_elapsed := extract(epoch FROM clock_timestamp() - r.started_at);
    IF p_seconds > v_elapsed + 10 THEN RAISE EXCEPTION 'Checkpoint time exceeds server time'; END IF;
    v_boss_cap := CASE r.operation WHEN 'rush' THEN 5 WHEN 'endless' THEN greatest(0, p_seconds / 300 + 1) ELSE 3 END;
    v_credit_cap := (snap.policy_limits->>'credits')::bigint;
    IF p_kills::bigint > 100 + p_seconds::bigint * 100
       OR p_bosses > v_boss_cap
       OR p_level::bigint > 100 + p_kills::bigint * 10
       OR v_credit_cap IS NULL OR p_run_credits > v_credit_cap THEN
        RAISE EXCEPTION 'Checkpoint values rejected';
    END IF;

    INSERT INTO public.aiu_combat_checkpoints
        (run_id, user_id, seq, session_epoch, seconds, kills, bosses, level, run_credits, extra_cores, server_elapsed)
    VALUES (p_run, u, p_seq, p_epoch, p_seconds, p_kills, p_bosses, p_level, p_run_credits, p_extra_cores, v_elapsed)
    RETURNING * INTO cp;

    RETURN jsonb_build_object('success', true, 'duplicate', false, 'run_id', p_run,
                              'checkpoint', public.aiu_combat_checkpoint_json(cp));
END $function$;

REVOKE ALL ON FUNCTION public.aiu_combat_checkpoint_save(p_run uuid, p_epoch integer, p_seq integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint, p_extra_cores integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_combat_checkpoint_save(p_run uuid, p_epoch integer, p_seq integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint, p_extra_cores integer) TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_combat_checkpoint_save(p_run uuid, p_epoch integer, p_seq integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint, p_extra_cores integer) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_combat_recover_settle(p_run uuid, p_expected_version bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    u    uuid := auth.uid();
    r    public.aiu_run_audit%ROWTYPE;
    rec  public.aiu_combat_recovery_receipts%ROWTYPE;
    cp   public.aiu_combat_checkpoints%ROWTYPE;
    f    jsonb;
    v_outcome text;
    v_recovery jsonb;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_run IS NULL OR p_expected_version IS NULL OR p_expected_version < 0 THEN
        RAISE EXCEPTION 'Invalid recovery request';
    END IF;

    PERFORM pg_advisory_xact_lock(hashtextextended(u::text, 401));
    IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.aiu_combat_run_snapshots WHERE run_id = p_run AND user_id = u) THEN
        RAISE EXCEPTION 'Server-managed combat required';
    END IF;

    SELECT * INTO rec FROM public.aiu_combat_recovery_receipts WHERE run_id = p_run;
    IF FOUND THEN
        IF rec.user_id IS DISTINCT FROM u THEN RAISE EXCEPTION 'Recovery ownership mismatch'; END IF;
        IF rec.expected_version IS DISTINCT FROM p_expected_version THEN
            RAISE EXCEPTION 'Recovery payload mismatch';
        END IF;
        IF rec.outcome = 'settled' THEN
            SELECT * INTO STRICT cp FROM public.aiu_combat_checkpoints WHERE run_id = p_run AND seq = rec.checkpoint_seq;
            f := public.aiu_run_finish_v2(p_run, rec.expected_version, cp.seconds, cp.kills, cp.bosses, false,
                                          cp.level, cp.run_credits, cp.extra_cores);
            RETURN f || jsonb_build_object('recovered', true, 'recovery_duplicate', true,
                                           'success_reward', false, 'first_clear_reward', false,
                                           'recovery', jsonb_build_object('outcome', rec.outcome,
                                               'checkpoint', rec.checkpoint, 'recovered_at', rec.recovered_at));
        END IF;
        RETURN jsonb_build_object('settled', false, 'recovered', false, 'recovery_duplicate', true,
                                  'reward_granted', false, 'run_id', p_run, 'status', r.status,
                                  'recovery', jsonb_build_object('outcome', rec.outcome, 'recovered_at', rec.recovered_at));
    END IF;

    IF r.status IS DISTINCT FROM 'open' OR r.finished_at IS NOT NULL THEN
        RAISE EXCEPTION 'Combat session is not open';
    END IF;

    SELECT * INTO cp FROM public.aiu_combat_checkpoints WHERE run_id = p_run ORDER BY seq DESC LIMIT 1;

    IF NOT FOUND THEN
        f := public.aiu_abandon_server_combat(p_run);
        INSERT INTO public.aiu_combat_recovery_receipts (run_id, user_id, outcome, expected_version)
        VALUES (p_run, u, 'no_checkpoint', p_expected_version);
        RETURN f || jsonb_build_object('settled', false, 'recovered', false, 'recovery_duplicate', false,
                                       'reason', 'no_checkpoint',
                                       'recovery', jsonb_build_object('outcome', 'no_checkpoint'));
    END IF;

    f := public.aiu_run_finish_v2(p_run, p_expected_version, cp.seconds, cp.kills, cp.bosses, false,
                                  cp.level, cp.run_credits, cp.extra_cores);

    v_outcome := CASE WHEN f->>'settled' = 'true' THEN 'settled' ELSE 'flagged' END;
    v_recovery := public.aiu_combat_checkpoint_json(cp);
    INSERT INTO public.aiu_combat_recovery_receipts (run_id, user_id, outcome, checkpoint_seq, checkpoint, expected_version)
    VALUES (p_run, u, v_outcome, cp.seq, v_recovery, p_expected_version);

    RETURN f || jsonb_build_object('recovered', v_outcome = 'settled', 'recovery_duplicate', false,
                                   'success_reward', false, 'first_clear_reward', false,
                                   'recovery', jsonb_build_object('outcome', v_outcome, 'checkpoint', v_recovery));
END $function$;

REVOKE ALL ON FUNCTION public.aiu_combat_recover_settle(p_run uuid, p_expected_version bigint) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_combat_recover_settle(p_run uuid, p_expected_version bigint) TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_combat_recover_settle(p_run uuid, p_expected_version bigint) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_combat_resume(p_run uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    u    uuid := auth.uid();
    r    public.aiu_run_audit%ROWTYPE;
    snap public.aiu_combat_run_snapshots%ROWTYPE;
    ses  public.aiu_combat_run_sessions%ROWTYPE;
    cp   public.aiu_combat_checkpoints%ROWTYPE;
    sup  public.aiu_combat_supply_receipts%ROWTYPE;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_run IS NULL THEN RAISE EXCEPTION 'Invalid combat session'; END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended(u::text, 401));
    IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    SELECT * INTO snap FROM public.aiu_combat_run_snapshots WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Server-managed combat required'; END IF;
    IF r.status IS DISTINCT FROM 'open' OR r.finished_at IS NOT NULL THEN
        RAISE EXCEPTION 'Combat session is not open';
    END IF;

    INSERT INTO public.aiu_combat_run_sessions (run_id, user_id, epoch, resume_count, last_resumed_at)
    VALUES (p_run, u, 1, 1, clock_timestamp())
    ON CONFLICT (run_id) DO UPDATE
        SET epoch = public.aiu_combat_run_sessions.epoch + 1,
            resume_count = public.aiu_combat_run_sessions.resume_count + 1,
            last_resumed_at = clock_timestamp()
    RETURNING * INTO ses;

    SELECT * INTO cp FROM public.aiu_combat_checkpoints WHERE run_id = p_run ORDER BY seq DESC LIMIT 1;
    SELECT * INTO sup FROM public.aiu_combat_supply_receipts WHERE run_id = p_run AND user_id = u;

    RETURN jsonb_build_object(
        'success', true, 'resumed', true, 'run_id', p_run,
        'epoch', ses.epoch, 'resume_count', ses.resume_count,
        'agent', r.agent, 'operation', r.operation, 'sector', r.sector, 'difficulty', r.difficulty,
        'started_at', r.started_at,
        'server_elapsed', round(extract(epoch FROM clock_timestamp() - r.started_at), 3),
        'source_save_version', snap.source_save_version,
        'policy_version', snap.policy_version,
        'supplies', coalesce(sup.consumed_supplies, '{}'::jsonb),
        'next_seq', coalesce(cp.seq, 0) + 1,
        'checkpoint', public.aiu_combat_checkpoint_json(cp));
END $function$;

REVOKE ALL ON FUNCTION public.aiu_combat_resume(p_run uuid) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_combat_resume(p_run uuid) TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_combat_resume(p_run uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_development_action(p_version bigint, p_action text, p_kind text, p_agent text DEFAULT ''::text, p_id text DEFAULT ''::text, p_method text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; d jsonb; g jsonb; h jsonb; jobs jsonb; j jsonb; a jsonb; b jsonb; slot_count int; rank int; branch int; pos int; cost bigint:=0; mat bigint:=0; material text; dur bigint; need bigint; sector int; difficulty int; t bigint; finish bigint; rate int; until_ms bigint; elapsed bigint; day_key text; tickets jsonb; v bigint; balance bigint; levels jsonb; unlocked jsonb; cfg record;
begin
 if u is null then raise exception 'Authentication required'; end if;
    PERFORM public.aiu_require_combat_idle(u);
    PERFORM public.aiu_require_v2_request_context('development');
    PERFORM public.aiu_require_live_content('development');

 if p_action is null or p_action not in ('start','claim','unlock','accelerate') or p_kind is null or p_kind not in ('hq','armory','trait') then raise exception 'Invalid action'; end if;
 select * into strict s from public.player_saves where user_id=u for update;
 if s.save_version is distinct from p_version then raise exception 'Save version conflict';end if;
 d:=s.save_data;g:=d->'progression';
 h:=coalesce(g->'development','{}');jobs:=coalesce(h->'jobs','[]');
 h:=h||jsonb_build_object('slots',coalesce(h->'slots','{}'),'tickets',coalesce(h->'tickets','{}'));
 slot_count:=greatest(1,least(3,coalesce((h->'slots'->>p_kind)::int,1)));
 material:=case p_kind when 'hq' then 'residualCore' when 'armory' then 'alloy' else 'tacticalData' end;
 t:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 day_key:=(clock_timestamp() at time zone 'Asia/Seoul')::date::text;
 if h->>'day' is distinct from day_key then h:=h||jsonb_build_object('day',day_key,'accelerations',0,'boostHours',0);end if;
 if p_action='unlock' then
  if slot_count>=3 or coalesce((g->>'sectorUnlocked')::int,0)<(case when slot_count=1 then 4 else 9 end) then raise exception 'Slot unavailable';end if;
  cost:=case when slot_count=1 then 10000 else 35000 end;mat:=case when slot_count=1 then 20 else 60 end;
  h:=jsonb_set(h,array['slots',p_kind],to_jsonb(slot_count+1));
 else
  if p_kind='hq' then
   if p_agent is distinct from '' then raise exception 'Invalid facility';end if;
   select * into cfg from (values ('command',1800,650,2,0),('training',1500,600,2,0),('armory',2200,800,3,1),('medical',1800,650,2,1),('archive',2200,750,3,2),('containment',3000,1000,4,2),('logistics',2000,700,3,3),('recycling',3500,1100,5,4)) q(id,base,step,mat,sector) where id=p_id;
   if not found then raise exception 'Unknown facility';end if;
   rank:=coalesce((g->'hqFacilities'->>p_id)::int,0);
   if rank not between 0 and 9 then raise exception 'Facility max';end if;
   if coalesce((g->>'sectorUnlocked')::int,0)<cfg.sector then raise exception 'Sector locked';end if;
   cost:=cfg.base+rank*cfg.step;mat:=cfg.mat+(rank/2)*2;dur:=(array[10,30,60,180,360,720,1440,2880,4320,7200])[rank+1]::bigint*60000;
  else
   if p_agent is null or not coalesce(g->'owned' ? p_agent,false) then raise exception 'Agent not owned';end if;
   if p_kind='armory' then
    if p_id is null or p_id not in ('0','1','2') then raise exception 'Invalid modification';end if;
    a:=coalesce(g->'armory'->p_agent,'{}');levels:=coalesce(a->'levels','{}');rank:=coalesce((levels->>p_id)::int,0);
    if rank not between 0 and 4 then raise exception 'Modification max';end if;
    need:=(array[2500,10000,26000,54000,100000])[rank+1];
    sector:=(array[0,2,4,9,14])[rank+1];difficulty:=(array[0,0,1,1,2])[rank+1];
    if coalesce((g->'mastery'->>p_agent)::bigint,0)<need or not exists(select 1 from jsonb_each(coalesce(g->'agentClears'->p_agent,'{}')) x where x.value='true'::jsonb and x.key ~ '^[0-9]+:[0-2]$' and split_part(x.key,':',1)::int>=sector and split_part(x.key,':',2)::int>=difficulty) then raise exception 'Modification requirements';end if;
    cost:=(array[2500,6000,14000,30000,60000])[rank+1];mat:=(array[3,8,18,35,70])[rank+1];dur:=(array[60,360,1440,4320,10080])[rank+1]::bigint*60000;
   else
    if p_id is null or p_id !~ '^[0-2]-[0-4]$' then raise exception 'Invalid trait';end if;
    branch:=split_part(p_id,'-',1)::int;rank:=split_part(p_id,'-',2)::int;
    a:=coalesce(g->'personnelTrees'->p_agent,'{}');unlocked:=coalesce(a->'unlocked','[]');
    if unlocked ? p_id or (rank>0 and not (unlocked ? (branch::text||'-'||(rank-1)::text))) then raise exception 'Trait unavailable';end if;
    need:=(array[800,2500,10000,26000,54000])[rank+1];
    if coalesce((g->'mastery'->>p_agent)::bigint,0)<need then raise exception 'Mastery required';end if;
    cost:=(array[500,1200,2500,4500,8000])[rank+1];mat:=(array[1,3,6,12,20])[rank+1];dur:=(array[15,60,360,1440,2880])[rank+1]::bigint*60000;
   end if;
  end if;
  select x.ord::int-1,x.value into pos,j from jsonb_array_elements(jobs) with ordinality x(value,ord) where x.value->>'kind'=p_kind and x.value->>'agent'=p_agent and x.value->>'id'=p_id limit 1;
  if p_action='start' then
   if j is not null or (select count(*) from jsonb_array_elements(jobs) x where x->>'kind'=p_kind)+(case when p_kind='trait' then (select count(*) from public.aiu_personnel_trait_research where user_id=u) else 0 end)>=slot_count then raise exception 'No free slot or duplicate job';end if;
   jobs:=jobs||jsonb_build_array(jsonb_build_object('kind',p_kind,'agent',p_agent,'id',p_id,'rank',rank,'start',t,'end',t+dur,'duration',dur));
  else
   if j is null or (j->>'rank')::int is distinct from rank then raise exception 'Job unavailable';end if;
   cost:=0;mat:=0;finish:=(j->>'end')::bigint;b:=j->'boost';
   if b is not null then
    rate:=coalesce((b->>'rate')::int,1);until_ms:=coalesce((b->>'until')::bigint,0);
    elapsed:=greatest(0,least(t,until_ms)-coalesce((b->>'updated')::bigint,t));
    finish:=finish-elapsed*greatest(0,rate-1);
    if t>=until_ms then j:=j-'boost';else j:=jsonb_set(j,'{boost,updated}',to_jsonb(t));end if;
   end if;
   j:=jsonb_set(j,'{end}',to_jsonb(finish));
   if p_action='claim' then
    if finish>t then raise exception 'Work not complete';end if;
    if p_kind='hq' then g:=jsonb_set(g,'{hqFacilities}',coalesce(g->'hqFacilities','{}')||jsonb_build_object(p_id,rank+1));
    elsif p_kind='armory' then
     a:=a||jsonb_build_object('levels',levels||jsonb_build_object(p_id,rank+1),'selected',coalesce(a->>'selected',p_id));
     g:=jsonb_set(g,'{armory}',coalesce(g->'armory','{}')||jsonb_build_object(p_agent,a));
    else
     a:=a||jsonb_build_object('unlocked',unlocked||jsonb_build_array(p_id),'equipped',coalesce(a->'equipped','[]'));
     g:=jsonb_set(g,'{personnelTrees}',coalesce(g->'personnelTrees','{}')||jsonb_build_object(p_agent,a));
    end if;
    jobs:=jobs-pos;
   else
    if finish<=t then raise exception 'Already complete';end if;
    if p_method='credit' then
     rate:=coalesce((h->>'accelerations')::int,0);if rate not between 0 and 2 then raise exception 'Daily limit';end if;
     cost:=(array[200,400,800])[rate+1];h:=jsonb_set(h,'{accelerations}',to_jsonb(rate+1));finish:=greatest(t,finish-600000);
    elsif p_method in ('1','3','8','24') then
     tickets:=h->'tickets';balance:=coalesce((tickets->>p_method)::bigint,0);if balance<1 then raise exception 'No ticket';end if;
     h:=jsonb_set(h,'{tickets}',tickets||jsonb_build_object(p_method,balance-1));finish:=greatest(t,finish-p_method::bigint*3600000);
    elsif p_method in ('b2','b3','b5') then
     rate:=substring(p_method from 2)::int;balance:=case rate when 2 then 20 when 3 then 50 else 100 end;
     if coalesce((h->>'boostHours')::int,0)>=6 or j ? 'boost' or coalesce((g->>'prisms')::bigint,0)<balance then raise exception 'Boost unavailable';end if;
     g:=jsonb_set(g,'{prisms}',to_jsonb((g->>'prisms')::bigint-balance));h:=jsonb_set(h,'{boostHours}',to_jsonb(coalesce((h->>'boostHours')::int,0)+1));
     j:=j||jsonb_build_object('boost',jsonb_build_object('rate',rate,'updated',t,'until',t+3600000));
    else raise exception 'Unknown acceleration';end if;
    jobs:=jsonb_set(jobs,array[pos::text],jsonb_set(j,'{end}',to_jsonb(finish)));
   end if;
  end if;
 end if;
 if coalesce((d->'profile'->>'credits')::bigint,0)<cost or coalesce((g->>material)::bigint,0)<mat then raise exception 'Insufficient materials';end if;
 if cost>0 then d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint-cost));end if;
 if mat>0 then g:=jsonb_set(g,array[material],to_jsonb((g->>material)::bigint-mat));end if;
 h:=h||jsonb_build_object('jobs',jobs);
 g:=jsonb_set(g,'{development}',h);d:=jsonb_set(d,'{progression}',g);
 update public.player_saves set save_data=d where user_id=u returning save_version into v;
 return jsonb_build_object('save_data',d,'save_version',v);
end $function$;

REVOKE ALL ON FUNCTION public.aiu_development_action(p_version bigint, p_action text, p_kind text, p_agent text, p_id text, p_method text) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_development_action(p_version bigint, p_action text, p_kind text, p_agent text, p_id text, p_method text) TO authenticated;

CREATE OR REPLACE FUNCTION public.aiu_equip_personnel_trait(p_request uuid, p_agent text, p_trait text, p_equipped boolean, p_expected_version bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    u uuid := auth.uid();

    s public.player_saves%ROWTYPE;

    prior
        public.aiu_trait_equipment_receipts%ROWTYPE;

    d jsonb;

    g jsonb;

    trees jsonb;

    agent_data jsonb;

    unlocked jsonb;

    equipped jsonb;

    next_equipped jsonb;

    expected_save jsonb;

    v_changed boolean;

    v_version bigint;

BEGIN

    -- 07. AUTHENTICATION AND INPUT GUARD

    IF u IS NULL THEN

        RAISE EXCEPTION
            'Authentication required';

    END IF;


    IF p_request IS NULL

    OR p_agent IS NULL

    OR length(p_agent) NOT BETWEEN 1 AND 40

    OR p_trait IS NULL

    OR p_trait !~ '^[0-2]-[0-4]$'

    OR p_equipped IS NULL

    OR p_expected_version IS NULL

    OR p_expected_version < 0

    THEN

        RAISE EXCEPTION
            'Invalid trait equipment request';

    END IF;


    -- 08. COMBAT TRANSACTION PROTECTION

    PERFORM public.aiu_require_combat_idle(u);


    IF NOT public.aiu_combat_server_enabled()
    THEN

        RAISE EXCEPTION
            'Combat server not activated';

    END IF;


    -- 09. LOCK CANONICAL SAVE

    SELECT *

    INTO STRICT s

    FROM public.player_saves

    WHERE user_id = u

    FOR UPDATE;


    d := s.save_data;

    g := d->'progression';


    IF jsonb_typeof(g)
        IS DISTINCT FROM 'object'

    OR jsonb_typeof(g->'owned')
        IS DISTINCT FROM 'array'

    THEN

        RAISE EXCEPTION
            'Invalid player progression';

    END IF;


    -- 10. VERIFY AGENT CATALOG AND OWNERSHIP

    IF NOT EXISTS (

        SELECT 1

        FROM public.aiu_agent_recruitment_policy AS ap

        WHERE ap.agent_id = p_agent

    ) THEN

        RAISE EXCEPTION
            'Unknown agent';

    END IF;


    IF NOT (g->'owned' ? p_agent)
    THEN

        RAISE EXCEPTION
            'Agent not owned';

    END IF;


    -- 11. LOAD CANONICAL TRAIT STATE

    trees := coalesce(

        g->'personnelTrees',

        '{}'::jsonb

    );


    IF jsonb_typeof(trees)
        IS DISTINCT FROM 'object'

    THEN

        RAISE EXCEPTION
            'Invalid personnel tree data';

    END IF;


    agent_data := coalesce(

        trees->p_agent,

        '{}'::jsonb

    );


    IF jsonb_typeof(agent_data)
        IS DISTINCT FROM 'object'

    THEN

        RAISE EXCEPTION
            'Invalid agent trait data';

    END IF;


    unlocked := coalesce(

        agent_data->'unlocked',

        '[]'::jsonb

    );


    equipped := coalesce(

        agent_data->'equipped',

        '[]'::jsonb

    );


    PERFORM public.aiu_validate_trait_equipment(

        unlocked,

        equipped

    );


    -- 12. CHECK REQUEST REPLAY

    SELECT *

    INTO prior

    FROM public.aiu_trait_equipment_receipts AS tr

    WHERE tr.user_id = u

      AND tr.request_id = p_request;


    IF FOUND THEN

        IF prior.agent_id
            IS DISTINCT FROM p_agent

        OR prior.trait_id
            IS DISTINCT FROM p_trait

        OR prior.requested_equipped
            IS DISTINCT FROM p_equipped

        OR prior.old_save_version
            IS DISTINCT FROM p_expected_version

        THEN

            RAISE EXCEPTION
                'Trait request payload mismatch';

        END IF;


        RETURN jsonb_build_object(

            'success', true,

            'duplicate', true,

            'changed', prior.changed,

            'agent_id', p_agent,

            'trait_id', p_trait,

            'requested_equipped', p_equipped,

            'equipped', equipped,

            'unlocked', unlocked,

            'trait_equipped',
                equipped ? p_trait,

            'save_data', s.save_data,

            'save_version', s.save_version

        );

    END IF;


    -- 13. VERIFY EXPECTED VERSION

    IF s.save_version
        IS DISTINCT FROM p_expected_version

    THEN

        RAISE EXCEPTION
            'Save version conflict';

    END IF;


    -- 14. VERIFY TRAIT UNLOCK STATE

    IF NOT (unlocked ? p_trait)
    THEN

        RAISE EXCEPTION
            'Trait not unlocked';

    END IF;


    -- 15. APPLY EXPLICIT EQUIPMENT STATE

    next_equipped := equipped;


    IF p_equipped THEN

        IF NOT (equipped ? p_trait)
        THEN

            IF jsonb_array_length(equipped) >= coalesce((select c.capacity from public.aiu_personnel_slot_capacity c where c.user_id = u),2)
            THEN

                RAISE EXCEPTION
                    'Trait equipment limit reached';

            END IF;


            next_equipped :=

                equipped

                || jsonb_build_array(p_trait);

        END IF;

    ELSE

        next_equipped := equipped - p_trait;

    END IF;


    PERFORM public.aiu_validate_trait_equipment(

        unlocked,

        next_equipped

    );


    v_changed :=
        next_equipped IS DISTINCT FROM equipped;

    v_version := s.save_version;


    -- 16. UPDATE CANONICAL SAVE

    IF v_changed THEN

        PERFORM public.aiu_require_live_content(
            'development'
        );


        agent_data := jsonb_set(

            agent_data,

            '{equipped}',

            next_equipped,

            true

        );


        trees := jsonb_set(

            trees,

            ARRAY[p_agent],

            agent_data,

            true

        );


        g := jsonb_set(

            g,

            '{personnelTrees}',

            trees,

            true

        );


        expected_save := jsonb_set(

            d,

            '{progression}',

            g,

            false

        );


        UPDATE public.player_saves

        SET save_data = expected_save

        WHERE user_id = u

        RETURNING save_version, save_data

        INTO v_version, d;


        IF v_version
            IS DISTINCT FROM s.save_version+1

        THEN

            RAISE EXCEPTION
                'Trait save version update failed';

        END IF;


        IF d IS DISTINCT FROM expected_save
        THEN

            RAISE EXCEPTION
                'Unexpected trait save mutation';

        END IF;


        IF public.aiu_wallet_snapshot(d)

            IS DISTINCT FROM

            public.aiu_wallet_snapshot(s.save_data)

        THEN

            RAISE EXCEPTION
                'Unexpected trait wallet mutation';

        END IF;

    END IF;


    -- 17. CREATE IMMUTABLE RECEIPT

    INSERT INTO
    public.aiu_trait_equipment_receipts (

        user_id,

        request_id,

        agent_id,

        trait_id,

        requested_equipped,

        previous_equipped,

        resulting_equipped,

        changed,

        old_save_version,

        new_save_version

    )

    VALUES (

        u,

        p_request,

        p_agent,

        p_trait,

        p_equipped,

        equipped,

        next_equipped,

        v_changed,

        s.save_version,

        v_version

    );


    -- 18. RETURN CANONICAL TRAIT STATE

    RETURN jsonb_build_object(

        'success', true,

        'duplicate', false,

        'changed', v_changed,

        'agent_id', p_agent,

        'trait_id', p_trait,

        'requested_equipped', p_equipped,

        'equipped', next_equipped,

        'unlocked', unlocked,

        'trait_equipped',
            next_equipped ? p_trait,

        'save_data', d,

        'save_version', v_version

    );

END;

$function$;

REVOKE ALL ON FUNCTION public.aiu_equip_personnel_trait(p_request uuid, p_agent text, p_trait text, p_equipped boolean, p_expected_version bigint) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_equip_personnel_trait(p_request uuid, p_agent text, p_trait text, p_equipped boolean, p_expected_version bigint) TO authenticated;

CREATE OR REPLACE FUNCTION public.aiu_execute_growth_request(p_request uuid, p_kind text, p_expected_version bigint, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    u uuid := auth.uid();

    saved public.player_saves%ROWTYPE;

    final_save public.player_saves%ROWTYPE;

    prior
        public.aiu_growth_request_receipts%ROWTYPE;

    result jsonb;

    request_action text;

    before_wallet jsonb;

    after_wallet jsonb;

BEGIN

    -- 07. AUTHENTICATION

    IF u IS NULL THEN
        RAISE EXCEPTION
            'Authentication required';
    END IF;


    IF p_request IS NULL

    OR p_kind IS NULL

    OR p_kind NOT IN (
        'research',
        'development'
    )

    OR p_expected_version IS NULL

    OR p_expected_version < 0

    OR jsonb_typeof(p_payload)
        IS DISTINCT FROM 'object'

    THEN

        RAISE EXCEPTION
            'Invalid growth request';

    END IF;


    request_action :=
        p_payload->>'action';


    IF request_action IS NULL THEN

        RAISE EXCEPTION
            'Invalid growth request action';

    END IF;


    IF p_kind = 'research'

       AND request_action NOT IN (

           'status',
           'start',
           'credit',
           'boost',
           'unlock'

       )

    THEN

        RAISE EXCEPTION
            'Invalid research request action';

    END IF;


    IF p_kind = 'development'

       AND request_action NOT IN (

           'start',
           'claim',
           'unlock',
           'accelerate'

       )

    THEN

        RAISE EXCEPTION
            'Invalid development request action';

    END IF;


    -- 08. COMBAT TRANSACTION LOCK

    PERFORM public.aiu_require_combat_idle(u);


    -- New recovery RPC is restricted to
    -- actively server-managed accounts.

    IF NOT public.aiu_combat_server_enabled()
    THEN

        RAISE EXCEPTION
            'Combat server not activated';

    END IF;


    -- 09. LOCK CANONICAL PLAYER SAVE

    SELECT *

    INTO STRICT saved

    FROM public.player_saves

    WHERE user_id = u

    FOR UPDATE;


    -- 10. CHECK EXISTING REQUEST RECEIPT

    SELECT *

    INTO prior

    FROM public.aiu_growth_request_receipts r

    WHERE r.user_id = u

      AND r.request_id = p_request;


    IF FOUND THEN

        IF prior.request_kind
            IS DISTINCT FROM p_kind

        OR prior.request_payload
            IS DISTINCT FROM p_payload

        OR prior.old_save_version
            IS DISTINCT FROM p_expected_version

        THEN

            RAISE EXCEPTION
                'Growth request payload mismatch';

        END IF;


        -- Do not apply the original mutation again.
        -- Return latest canonical data.

        RETURN jsonb_build_object(

            'success',true,

            'duplicate',true,

            'request_id',p_request,

            'request_kind',p_kind,

            'request_payload',p_payload,

            'transaction_version',
                prior.new_save_version,

            'wallet_before',
                prior.wallet_before,

            'wallet_after',
                prior.wallet_after,

            'save_data',saved.save_data,

            'save_version',saved.save_version

        );

    END IF;


    -- 11. CHECK VERSION FOR NEW REQUEST

    IF saved.save_version
        IS DISTINCT FROM p_expected_version

    THEN

        RAISE EXCEPTION
            'Save version conflict';

    END IF;


    -- 12. CAPTURE PRE-TRANSACTION WALLET

    before_wallet :=
        public.aiu_wallet_snapshot(
            saved.save_data
        );


    -- 13. EXECUTE EXISTING VALIDATED BUSINESS LOGIC

    IF p_kind = 'research' THEN

        IF request_action <> 'status' THEN

            PERFORM public.aiu_require_live_content(
                'research'
            );

        END IF;


        result := public.aiu_research_action(

            p_expected_version,

            request_action,

            p_payload->>'research_id',

            (p_payload->>'target_slot')::integer,

            (p_payload->>'boost_rate')::integer

        );

    ELSE

        PERFORM public.aiu_require_live_content(
            'development'
        );


        IF p_payload->>'kind' = 'trait_upgrade' THEN
IF NOT EXISTS (SELECT 1 FROM public.aiu_personnel_v2_test_accounts WHERE user_id=u) THEN RAISE EXCEPTION 'Personnel upgrade not enabled'; END IF;
result := public.aiu_personnel_development_dispatch(p_expected_version,request_action,p_payload->>'kind',p_payload->>'agent',p_payload->>'id',p_payload->>'method');
ELSE
result := public.aiu_development_action(

            p_expected_version,

            request_action,

            p_payload->>'kind',

            p_payload->>'agent',

            p_payload->>'id',

            p_payload->>'method'

        );

    END IF;
END IF;


    -- 14. VERIFY CANONICAL TRANSACTION RESULT

    SELECT *

    INTO STRICT final_save

    FROM public.player_saves

    WHERE user_id = u;


    IF final_save.save_version
        IS DISTINCT FROM saved.save_version+1

    OR result->'save_data'
        IS DISTINCT FROM final_save.save_data

    OR (result->>'save_version')::bigint
        IS DISTINCT FROM final_save.save_version

    THEN

        RAISE EXCEPTION
            'Growth transaction result mismatch';

    END IF;


    after_wallet :=
        public.aiu_wallet_snapshot(
            final_save.save_data
        );


    -- 15. STORE IMMUTABLE TRANSACTION RECEIPT

    INSERT INTO
    public.aiu_growth_request_receipts (

        user_id,

        request_id,

        request_kind,

        request_payload,

        old_save_version,

        new_save_version,

        wallet_before,

        wallet_after

    )

    VALUES (

        u,

        p_request,

        p_kind,

        p_payload,

        saved.save_version,

        final_save.save_version,

        before_wallet,

        after_wallet

    );


    -- 16. RETURN AUTHORITATIVE RESULT

    RETURN jsonb_build_object(

        'success',true,

        'duplicate',false,

        'request_id',p_request,

        'request_kind',p_kind,

        'request_payload',p_payload,

        'transaction_version',
            final_save.save_version,

        'wallet_before',before_wallet,

        'wallet_after',after_wallet,

        'save_data',final_save.save_data,

        'save_version',final_save.save_version

    );

END;

$function$;

REVOKE ALL ON FUNCTION public.aiu_execute_growth_request(p_request uuid, p_kind text, p_expected_version bigint, p_payload jsonb) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.aiu_field_supply_purchase(p_run uuid, p_request uuid, p_offer text, p_earned integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    u        uuid := auth.uid();
    r        public.aiu_run_audit%ROWTYPE;
    snap     public.aiu_combat_run_snapshots%ROWTYPE;
    o        public.aiu_field_supply_offers%ROWTYPE;
    dup      public.aiu_field_supply_purchases%ROWTYPE;
    prev     public.aiu_field_supply_purchases%ROWTYPE;
    cp       record;
    v_elapsed numeric;
    v_boss_cap integer;
    v_waves   integer;
    v_cap     bigint;
    v_spent   integer;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF num_nulls(p_run, p_request, p_offer, p_earned, p_seconds, p_kills, p_bosses, p_level, p_run_credits) > 0
       OR p_earned < 0 OR p_seconds NOT BETWEEN 0 AND 604800 OR p_kills < 0 OR p_bosses < 0
       OR p_level < 1 OR p_run_credits < 0 THEN
        RAISE EXCEPTION 'Invalid field supply request';
    END IF;

    PERFORM pg_advisory_xact_lock(hashtextextended(u::text, 401));
    IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

    SELECT * INTO dup FROM public.aiu_field_supply_purchases WHERE user_id = u AND request_id = p_request;
    IF FOUND THEN
        IF dup.run_id IS DISTINCT FROM p_run OR dup.offer_id IS DISTINCT FROM p_offer OR dup.claimed_earned IS DISTINCT FROM p_earned THEN
            RAISE EXCEPTION 'Field supply request payload mismatch';
        END IF;
        RETURN jsonb_build_object('success', true, 'duplicate', true, 'run_id', p_run, 'offer_id', dup.offer_id,
                                  'price', dup.price, 'balance', p_earned - (public.aiu_field_supply_state(p_run)->>'spent')::integer)
               || public.aiu_field_supply_state(p_run);
    END IF;

    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    SELECT * INTO snap FROM public.aiu_combat_run_snapshots WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Server-managed combat required'; END IF;
    IF r.status IS DISTINCT FROM 'open' OR r.finished_at IS NOT NULL THEN
        RAISE EXCEPTION 'Combat session is not open';
    END IF;

    SELECT * INTO o FROM public.aiu_field_supply_offers WHERE offer_id = p_offer AND active;
    IF NOT FOUND THEN RAISE EXCEPTION 'Unknown field supply offer'; END IF;
    IF EXISTS (SELECT 1 FROM public.aiu_field_supply_purchases WHERE run_id = p_run AND offer_id = p_offer) THEN
        RAISE EXCEPTION 'Field supply already purchased';
    END IF;

    v_elapsed := extract(epoch FROM clock_timestamp() - r.started_at);
    v_boss_cap := CASE r.operation WHEN 'rush' THEN 5 WHEN 'endless' THEN greatest(0, p_seconds / 300 + 1) ELSE 3 END;
    IF p_seconds > v_elapsed + 10
       OR p_kills::bigint > 100 + p_seconds::bigint * 100
       OR p_bosses > v_boss_cap
       OR p_level::bigint > 100 + p_kills::bigint * 10
       OR p_run_credits > coalesce((snap.policy_limits->>'credits')::bigint, -1) THEN
        RAISE EXCEPTION 'Field supply progress rejected';
    END IF;

    SELECT * INTO prev FROM public.aiu_field_supply_purchases WHERE run_id = p_run ORDER BY created_at DESC LIMIT 1;
    IF FOUND AND (p_seconds < prev.seconds OR p_kills < prev.kills OR p_bosses < prev.bosses OR p_level < prev.level
                  OR p_run_credits < prev.run_credits OR p_earned < prev.claimed_earned) THEN
        RAISE EXCEPTION 'Field supply progress regression';
    END IF;
    SELECT c.seconds, c.kills, c.bosses, c.level, c.run_credits INTO cp
      FROM public.aiu_combat_checkpoints c WHERE c.run_id = p_run ORDER BY c.seq DESC LIMIT 1;
    IF FOUND AND (p_seconds < cp.seconds OR p_kills < cp.kills OR p_bosses < cp.bosses OR p_level < cp.level
                  OR p_run_credits < cp.run_credits) THEN
        RAISE EXCEPTION 'Field supply progress regression';
    END IF;

    v_waves := CASE r.operation WHEN 'endless' THEN p_seconds / 300 + 1 ELSE 2 END;
    v_cap := (p_kills::bigint * 8 + p_bosses::bigint * 100) / 90 + 8::bigint * v_waves;
    IF p_earned > v_cap THEN RAISE EXCEPTION 'Field supply balance rejected'; END IF;

    SELECT coalesce(sum(price), 0) INTO v_spent FROM public.aiu_field_supply_purchases WHERE run_id = p_run;
    IF v_spent + o.price > p_earned THEN RAISE EXCEPTION 'Insufficient field supply'; END IF;

    INSERT INTO public.aiu_field_supply_purchases
        (run_id, user_id, request_id, offer_id, price, claimed_earned, spent_after,
         seconds, kills, bosses, level, run_credits, server_elapsed)
    VALUES (p_run, u, p_request, p_offer, o.price, p_earned, v_spent + o.price,
            p_seconds, p_kills, p_bosses, p_level, p_run_credits, v_elapsed);

    RETURN jsonb_build_object('success', true, 'duplicate', false, 'run_id', p_run, 'offer_id', p_offer,
                              'price', o.price, 'balance', p_earned - v_spent - o.price)
           || public.aiu_field_supply_state(p_run);
END $function$;

REVOKE ALL ON FUNCTION public.aiu_field_supply_purchase(p_run uuid, p_request uuid, p_offer text, p_earned integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_field_supply_purchase(p_run uuid, p_request uuid, p_offer text, p_earned integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint) TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_field_supply_purchase(p_run uuid, p_request uuid, p_offer text, p_earned integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_field_supply_state(p_run uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
    SELECT jsonb_build_object(
        'spent', coalesce(sum(x.price), 0),
        'claimed_earned', coalesce(max(x.claimed_earned), 0),
        'bought', coalesce(jsonb_agg(x.offer_id ORDER BY x.created_at) FILTER (WHERE x.offer_id IS NOT NULL), '[]'::jsonb),
        'purchases', coalesce(jsonb_agg(jsonb_build_object('offer_id', x.offer_id, 'price', x.price, 'at', x.seconds)
                                        ORDER BY x.created_at) FILTER (WHERE x.offer_id IS NOT NULL), '[]'::jsonb))
    FROM public.aiu_field_supply_purchases x WHERE x.run_id = p_run
$function$;

REVOKE ALL ON FUNCTION public.aiu_field_supply_state(p_run uuid) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_field_supply_state(p_run uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_field_supply_status(p_run uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid := auth.uid(); r public.aiu_run_audit%ROWTYPE;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_run IS NULL THEN RAISE EXCEPTION 'Invalid combat session'; END IF;
    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    RETURN jsonb_build_object('success', true, 'run_id', p_run, 'open', r.status = 'open' AND r.finished_at IS NULL,
        'offers', (SELECT jsonb_agg(jsonb_build_object('offer_id', offer_id, 'price', price) ORDER BY sort)
                     FROM public.aiu_field_supply_offers WHERE active))
        || public.aiu_field_supply_state(p_run);
END $function$;

REVOKE ALL ON FUNCTION public.aiu_field_supply_status(p_run uuid) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_field_supply_status(p_run uuid) TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_field_supply_status(p_run uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_guard_combat_checkpoints()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용
    IF TG_OP = 'DELETE' AND (to_jsonb(OLD) ? 'user_id')
       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>'user_id')::uuid) THEN
        RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Combat checkpoints are immutable';
END $function$;

REVOKE ALL ON FUNCTION public.aiu_guard_combat_checkpoints() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_guard_combat_checkpoints() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_guard_combat_recovery_receipts()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용
    IF TG_OP = 'DELETE' AND (to_jsonb(OLD) ? 'user_id')
       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>'user_id')::uuid) THEN
        RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Combat recovery receipts are immutable';
END $function$;

REVOKE ALL ON FUNCTION public.aiu_guard_combat_recovery_receipts() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_guard_combat_recovery_receipts() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_guard_combat_run_sessions()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용
    IF TG_OP = 'DELETE' AND (to_jsonb(OLD) ? 'user_id')
       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>'user_id')::uuid) THEN
        RETURN OLD;
    END IF;
    IF TG_OP <> 'UPDATE' THEN
        RAISE EXCEPTION 'Combat sessions are protected';
    END IF;
    IF NEW.run_id IS DISTINCT FROM OLD.run_id OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.epoch <> OLD.epoch + 1 OR NEW.resume_count <> OLD.resume_count + 1 THEN
        RAISE EXCEPTION 'Combat sessions are protected';
    END IF;
    RETURN NEW;
END $function$;

REVOKE ALL ON FUNCTION public.aiu_guard_combat_run_sessions() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_guard_combat_run_sessions() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_guard_field_supply_purchases()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용
    IF TG_OP = 'DELETE' AND (to_jsonb(OLD) ? 'user_id')
       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>'user_id')::uuid) THEN
        RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Field supply purchases are immutable';
END $function$;

REVOKE ALL ON FUNCTION public.aiu_guard_field_supply_purchases() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_guard_field_supply_purchases() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_guard_reward_policy_history()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
    IF TG_OP = 'TRUNCATE' OR TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Reward policy history is immutable'; END IF;
    IF NEW.operation IS DISTINCT FROM OLD.operation OR NEW.sector IS DISTINCT FROM OLD.sector
       OR NEW.difficulty IS DISTINCT FROM OLD.difficulty OR NEW.policy_version IS DISTINCT FROM OLD.policy_version
       OR NEW.limits IS DISTINCT FROM OLD.limits OR NEW.recorded_at IS DISTINCT FROM OLD.recorded_at
       OR (OLD.revoked AND NOT NEW.revoked) THEN
        RAISE EXCEPTION 'Reward policy history is immutable';
    END IF;
    RETURN NEW;
END $function$;

REVOKE ALL ON FUNCTION public.aiu_guard_reward_policy_history() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_guard_reward_policy_history() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_my_combat_transaction_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 30R-C: checkpoint, epoch, next_seq, resumable, recovery_available 추가
DECLARE
    u uuid := auth.uid();
    v_run jsonb;
    v_run_id uuid;
    v_active boolean;
    cp public.aiu_combat_checkpoints%ROWTYPE;
    v_epoch integer;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;

    SELECT r.run_id, jsonb_build_object(
        'run_id', r.run_id, 'agent', r.agent, 'operation', r.operation, 'sector', r.sector,
        'difficulty', r.difficulty, 'started_at', r.started_at,
        'source_save_version', s.source_save_version, 'policy_version', s.policy_version)
    INTO v_run_id, v_run
    FROM public.aiu_run_audit AS r
    JOIN public.aiu_combat_run_snapshots AS s ON s.run_id = r.run_id AND s.user_id = r.user_id
    WHERE r.user_id = u AND r.status = 'open' AND r.finished_at IS NULL
    ORDER BY r.started_at DESC
    LIMIT 1;

    v_active := public.aiu_combat_server_enabled();

    IF v_run_id IS NOT NULL THEN
        SELECT * INTO cp FROM public.aiu_combat_checkpoints WHERE run_id = v_run_id ORDER BY seq DESC LIMIT 1;
        v_epoch := coalesce((SELECT epoch FROM public.aiu_combat_run_sessions WHERE run_id = v_run_id), 0);
        v_run := v_run || jsonb_build_object(
            'epoch', v_epoch,
            'next_seq', coalesce(cp.seq, 0) + 1,
            'server_elapsed', round(extract(epoch FROM clock_timestamp() - (v_run->>'started_at')::timestamptz), 3),
            'checkpoint', public.aiu_combat_checkpoint_json(cp));
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'server_managed', v_active,
        'combat_in_progress', v_run IS NOT NULL,
        'mutation_blocked', v_run IS NOT NULL,
        'recovery_required', v_run IS NOT NULL AND NOT v_active,
        'resumable', v_run IS NOT NULL AND v_active,
        'recovery_available', v_run IS NOT NULL AND v_active AND cp.run_id IS NOT NULL,
        'run', v_run);
END $function$;

REVOKE ALL ON FUNCTION public.aiu_my_combat_transaction_status() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_my_combat_transaction_status() TO authenticated;

CREATE OR REPLACE FUNCTION public.aiu_personnel_boost_finish(p_finish timestamp with time zone, p_updated timestamp with time zone, p_until timestamp with time zone, p_now timestamp with time zone, p_rate integer)
 RETURNS timestamp with time zone
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$
select p_finish - greatest(interval '0',least(p_now,p_until)-p_updated)* (case when p_rate in (2,3,5) then p_rate-1 else 0 end)
$function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_boost_finish(p_finish timestamp with time zone, p_updated timestamp with time zone, p_until timestamp with time zone, p_now timestamp with time zone, p_rate integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_boost_finish(p_finish timestamp with time zone, p_updated timestamp with time zone, p_until timestamp with time zone, p_now timestamp with time zone, p_rate integer) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_boost_price(p_rate integer)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$select case p_rate when 2 then 20 when 3 then 50 when 5 then 100 else null end$function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_boost_price(p_rate integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_boost_price(p_rate integer) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_development_dispatch(p_version bigint, p_action text, p_kind text, p_agent text, p_id text, p_method text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
perform public.aiu_require_v2_request_context('development');
if p_kind is distinct from 'trait_upgrade' then raise exception 'Invalid personnel development kind'; end if;
if p_action in ('start','claim') then
if coalesce(p_method,'')<>'' then raise exception 'Invalid method'; end if;
return public.aiu_personnel_trait_upgrade(p_version,p_action,p_agent,p_id);
elsif p_action='accelerate' then
if p_method in ('b2','b3','b5') then
return public.aiu_personnel_trait_boost(p_version,p_agent,p_id,substring(p_method from 2)::integer);
end if;
return public.aiu_personnel_trait_accelerate(p_version,p_agent,p_id,p_method);
end if;
raise exception 'Invalid personnel development action';
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_development_dispatch(p_version bigint, p_action text, p_kind text, p_agent text, p_id text, p_method text) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_development_dispatch(p_version bigint, p_action text, p_kind text, p_agent text, p_id text, p_method text) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_slot_action(p_request uuid, p_version bigint, p_action text, p_slot integer, p_agent text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; r public.aiu_personnel_slot_receipts%rowtype; j public.aiu_personnel_slot_research%rowtype; c int; terms jsonb; d jsonb; g jsonb; cr bigint; td bigint; pr bigint; v bigint; t timestamptz:=clock_timestamp();
begin
if u is null or p_request is null or p_version is null or p_version<0 or p_action is null or p_action not in ('start','claim','purchase') or p_slot is null or p_slot not between 3 and 5 then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
if not public.aiu_combat_server_enabled() then raise exception 'Combat server not activated'; end if;
perform public.aiu_require_live_content('development');
select * into strict s from public.player_saves where user_id=u for update;
select * into r from public.aiu_personnel_slot_receipts where user_id=u and request_id=p_request;
if found then
if r.action is distinct from p_action or r.target_slot is distinct from p_slot or r.old_save_version is distinct from p_version then raise exception 'Request mismatch'; end if;
return jsonb_build_object('success',true,'duplicate',true,'save_data',s.save_data,'save_version',s.save_version,'status',public.aiu_personnel_slot_status());
end if;
if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
select capacity into c from public.aiu_personnel_slot_capacity where user_id=u;
if p_slot<>coalesce(c,2)+1 then raise exception 'Slot unavailable'; end if;
select * into j from public.aiu_personnel_slot_research where user_id=u;
terms:=public.aiu_personnel_slot_terms(p_slot); d:=s.save_data; g:=d->'progression';
if p_action='claim' then
if j.user_id is null or j.target_slot<>p_slot or j.completes_at>t then raise exception 'Research not complete'; end if;
delete from public.aiu_personnel_slot_research where user_id=u;
else
if j.user_id is not null then raise exception 'Research already active'; end if;
if not coalesce(g->'owned' ? p_agent,false) then raise exception 'Agent not owned'; end if;
-- Existing mastery XP thresholds for levels 10,20,30 must be verified before enabling purchases.

if coalesce((g->'mastery'->>p_agent)::bigint,0)<(array[2500,10000,26000])[p_slot-2] then raise exception 'Mastery required'; end if;
if p_action='start' then
cr:=(terms->>'credits')::bigint; td:=(terms->>'tacticalData')::bigint;
if coalesce((d->'profile'->>'credits')::bigint,0)<cr or coalesce((g->>'tacticalData')::bigint,0)<td then raise exception 'Insufficient materials'; end if;
d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint-cr));
g:=jsonb_set(g,'{tacticalData}',to_jsonb((g->>'tacticalData')::bigint-td));
insert into public.aiu_personnel_slot_research(user_id,target_slot,started_at,completes_at) values(u,p_slot,t,t+make_interval(mins=>(terms->>'minutes')::int));
else
pr:=(terms->>'prisms')::bigint;
if coalesce((g->>'prisms')::bigint,0)<pr then raise exception 'Insufficient prisms'; end if;
g:=jsonb_set(g,'{prisms}',to_jsonb((g->>'prisms')::bigint-pr));
end if;
d:=jsonb_set(d,'{progression}',g);

end if;
if p_action<>'start' then insert into public.aiu_personnel_slot_capacity(user_id,capacity) values(u,p_slot) on conflict(user_id) do update set capacity=excluded.capacity; end if;
update public.player_saves set save_data=d where user_id=u returning save_version into v;
if v is distinct from p_version+1 then raise exception 'Save version update failed'; end if;
insert into public.aiu_personnel_slot_receipts(user_id,request_id,action,target_slot,old_save_version,new_save_version) values(u,p_request,p_action,p_slot,p_version,v);
return jsonb_build_object('success',true,'duplicate',false,'save_data',d,'save_version',v,'status',public.aiu_personnel_slot_status());
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_slot_action(p_request uuid, p_version bigint, p_action text, p_slot integer, p_agent text) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_slot_action(p_request uuid, p_version bigint, p_action text, p_slot integer, p_agent text) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_slot_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); c integer; j jsonb;
begin
if u is null then raise exception 'Authentication required'; end if;
select capacity into c from public.aiu_personnel_slot_capacity where user_id=u;
select jsonb_build_object('target_slot',target_slot,'started_at',started_at,'completes_at',completes_at) into j from public.aiu_personnel_slot_research where user_id=u;
return jsonb_build_object('capacity',coalesce(c,2),'research',j,'next_terms',public.aiu_personnel_slot_terms(coalesce(c,2)+1),'server_time',now());
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_slot_status() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_slot_status() TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_slot_status() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_slot_terms(p_slot integer)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$
select case when p_slot between 3 and 5 then jsonb_build_object(
'minutes',(array[360,1440,2880])[p_slot-2],
'credits',(array[3000,8000,15000])[p_slot-2],
'tacticalData',(array[5,12,25])[p_slot-2],
'mastery',(array[10,20,30])[p_slot-2],
'prisms',(array[200,400,800])[p_slot-2]) end
$function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_slot_terms(p_slot integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_slot_terms(p_slot integer) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_trait_accelerate(p_version bigint, p_agent text, p_trait text, p_method text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; j public.aiu_personnel_trait_research%rowtype; d jsonb; g jsonb; h jsonb; tickets jsonb; t timestamptz; f timestamptz; day_key text; n integer; c integer:=0; delta interval; balance bigint; v bigint;
begin
if u is null or p_version is null or p_version<0 or p_agent is null or p_trait is null or p_trait !~ '^[0-2]-[0-4]$' or p_method is null or p_method not in ('credit','1','3','8','24') then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_v2_request_context('development');
perform public.aiu_require_live_content('development');
if not public.aiu_combat_server_enabled() then raise exception 'Combat server not activated'; end if;
select * into strict s from public.player_saves where user_id=u for update;
if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
t:=clock_timestamp(); d:=s.save_data; g:=d->'progression'; h:=coalesce(g->'development','{}'::jsonb);
select * into strict j from public.aiu_personnel_trait_research where user_id=u and agent_id=p_agent and trait_id=p_trait;
f:=coalesce(public.aiu_personnel_boost_finish(j.completes_at,j.boost_updated,j.boost_until,t,j.boost_rate),j.completes_at);
if f<=t then raise exception 'Already complete'; end if;
day_key:=(t at time zone 'Asia/Seoul')::date::text;
if h->>'day' is distinct from day_key then h:=h||jsonb_build_object('day',day_key,'accelerations',0,'boostHours',0); end if;
if p_method='credit' then
n:=coalesce((h->>'accelerations')::int,0);
if n not between 0 and 2 then raise exception 'Daily limit'; end if;
c:=(array[200,400,800])[n+1];
if coalesce((d->'profile'->>'credits')::bigint,0)<c then raise exception 'Insufficient credits'; end if;
d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint-c));
h:=h||jsonb_build_object('accelerations',n+1); delta:=interval '10 minutes';
else
tickets:=coalesce(h->'tickets','{}'::jsonb); balance:=coalesce((tickets->>p_method)::bigint,0);
if balance<1 then raise exception 'No ticket'; end if;
h:=h||jsonb_build_object('tickets',tickets||jsonb_build_object(p_method,balance-1)); delta:=make_interval(hours=>p_method::integer);
end if;
f:=greatest(t,j.started_at+interval '1 microsecond',f-delta);
update public.aiu_personnel_trait_research set completes_at=f,boost_rate=case when j.boost_until>t and f>t then j.boost_rate end,boost_updated=case when j.boost_until>t and f>t then t end,boost_until=case when j.boost_until>t and f>t then j.boost_until end where user_id=u and agent_id=p_agent and trait_id=p_trait;
g:=jsonb_set(g,'{development}',h); d:=jsonb_set(d,'{progression}',g);
update public.player_saves set save_data=d where user_id=u returning save_version into v;
if v is distinct from p_version+1 then raise exception 'Save version update failed'; end if;
return jsonb_build_object('save_data',d,'save_version',v,'completes_at',f);
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_trait_accelerate(p_version bigint, p_agent text, p_trait text, p_method text) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_trait_accelerate(p_version bigint, p_agent text, p_trait text, p_method text) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_trait_accelerate(p_request uuid, p_version bigint, p_agent text, p_trait text, p_method text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; r public.aiu_personnel_trait_acceleration_receipts%rowtype; result jsonb;
begin
if u is null or p_request is null or p_version is null or p_version<0 then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_live_content('development');
select * into strict s from public.player_saves where user_id=u for update;
select * into r from public.aiu_personnel_trait_acceleration_receipts where user_id=u and request_id=p_request;
if found then
if r.old_version is distinct from p_version or r.agent_id is distinct from p_agent or r.trait_id is distinct from p_trait or r.method is distinct from p_method then raise exception 'Request mismatch'; end if;
return jsonb_build_object('save_data',s.save_data,'save_version',s.save_version,'completes_at',r.completes_at,'duplicate',true);
end if;
result:=public.aiu_personnel_trait_accelerate(p_version,p_agent,p_trait,p_method);
insert into public.aiu_personnel_trait_acceleration_receipts(user_id,request_id,agent_id,trait_id,method,old_version,new_version,completes_at) values(u,p_request,p_agent,p_trait,p_method,p_version,(result->>'save_version')::bigint,(result->>'completes_at')::timestamptz);
return result||jsonb_build_object('duplicate',false);
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_trait_accelerate(p_request uuid, p_version bigint, p_agent text, p_trait text, p_method text) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_trait_accelerate(p_request uuid, p_version bigint, p_agent text, p_trait text, p_method text) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_trait_boost(p_version bigint, p_agent text, p_trait text, p_rate integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; j public.aiu_personnel_trait_research%rowtype; d jsonb; g jsonb; h jsonb; t timestamptz; f timestamptz; c integer; day_key text; n integer; v bigint;
begin
c:=public.aiu_personnel_boost_price(p_rate);
if u is null or p_version is null or p_version<0 or p_agent is null or p_trait is null or p_trait !~ '^[0-2]-[0-4]$' or c is null then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_v2_request_context('development');
perform public.aiu_require_live_content('development');
if not public.aiu_combat_server_enabled() then raise exception 'Combat server not activated'; end if;
select * into strict s from public.player_saves where user_id=u for update;
if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
t:=clock_timestamp(); d:=s.save_data; g:=d->'progression'; h:=coalesce(g->'development','{}'::jsonb);
select * into strict j from public.aiu_personnel_trait_research where user_id=u and agent_id=p_agent and trait_id=p_trait;
if j.boost_until>t then raise exception 'Boost already active'; end if;
f:=coalesce(public.aiu_personnel_boost_finish(j.completes_at,j.boost_updated,j.boost_until,t,j.boost_rate),j.completes_at);
if f<=t then raise exception 'Already complete'; end if;
day_key:=(t at time zone 'Asia/Seoul')::date::text;
if h->>'day' is distinct from day_key then h:=h||jsonb_build_object('day',day_key,'accelerations',0,'boostHours',0); end if;
n:=coalesce((h->>'boostHours')::int,0);
if n not between 0 and 5 or coalesce((g->>'prisms')::bigint,0)<c then raise exception 'Boost unavailable'; end if;
g:=jsonb_set(g,'{prisms}',to_jsonb((g->>'prisms')::bigint-c));
g:=jsonb_set(g,'{development}',h||jsonb_build_object('boostHours',n+1));
d:=jsonb_set(d,'{progression}',g);
update public.aiu_personnel_trait_research set completes_at=f,boost_rate=p_rate,boost_updated=t,boost_until=t+interval '1 hour' where user_id=u and agent_id=p_agent and trait_id=p_trait;
update public.player_saves set save_data=d where user_id=u returning save_version into v;
if v is distinct from p_version+1 then raise exception 'Save version update failed'; end if;
return jsonb_build_object('save_data',d,'save_version',v,'boost_rate',p_rate,'boost_until',t+interval '1 hour');
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_trait_boost(p_version bigint, p_agent text, p_trait text, p_rate integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_trait_boost(p_version bigint, p_agent text, p_trait text, p_rate integer) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_trait_boost(p_request uuid, p_version bigint, p_agent text, p_trait text, p_rate integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; r public.aiu_personnel_trait_boost_receipts%rowtype; result jsonb;
begin
if u is null or p_request is null or p_version is null or p_version<0 then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_live_content('development');
select * into strict s from public.player_saves where user_id=u for update;
select * into r from public.aiu_personnel_trait_boost_receipts where user_id=u and request_id=p_request;
if found then
if r.old_version is distinct from p_version or r.agent_id is distinct from p_agent or r.trait_id is distinct from p_trait or r.rate is distinct from p_rate then raise exception 'Request mismatch'; end if;
return jsonb_build_object('save_data',s.save_data,'save_version',s.save_version,'boost_rate',r.rate,'boost_until',r.boost_until,'duplicate',true);
end if;
result:=public.aiu_personnel_trait_boost(p_version,p_agent,p_trait,p_rate);
insert into public.aiu_personnel_trait_boost_receipts(user_id,request_id,agent_id,trait_id,rate,cost,old_version,new_version,boost_until) values(u,p_request,p_agent,p_trait,p_rate,public.aiu_personnel_boost_price(p_rate),p_version,(result->>'save_version')::bigint,(result->>'boost_until')::timestamptz);
return result||jsonb_build_object('duplicate',false);
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_trait_boost(p_request uuid, p_version bigint, p_agent text, p_trait text, p_rate integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_trait_boost(p_request uuid, p_version bigint, p_agent text, p_trait text, p_rate integer) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_trait_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid();
begin
if u is null then raise exception 'Authentication required'; end if;
return jsonb_build_object(
'levels',coalesce((select jsonb_agg(jsonb_build_object('agent_id',agent_id,'trait_id',trait_id,'level',level) order by agent_id,trait_id) from public.aiu_personnel_trait_levels where user_id=u),'[]'::jsonb),
'research',coalesce((select jsonb_agg(jsonb_build_object('agent_id',agent_id,'trait_id',trait_id,'target_level',target_level,'started_at',started_at,'completes_at',coalesce(public.aiu_personnel_boost_finish(completes_at,boost_updated,boost_until,now(),boost_rate),completes_at),'boost_rate',case when boost_until>now() then boost_rate else 1 end,'boost_until',boost_until) order by agent_id,trait_id) from public.aiu_personnel_trait_research where user_id=u),'[]'::jsonb),
'server_time',now());
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_trait_status() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_trait_status() TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_trait_status() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_trait_upgrade(p_version bigint, p_action text, p_agent text, p_trait text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; d jsonb; g jsonb; j public.aiu_personnel_trait_research%rowtype; lv int; tier int; terms jsonb; cr bigint; td bigint; v bigint; t timestamptz:=clock_timestamp();
begin
if u is null or p_version is null or p_action is null or p_action not in ('start','claim') or p_agent is null or p_trait is null or p_trait !~ '^[0-2]-[0-4]$' then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_v2_request_context('development');
perform public.aiu_require_live_content('development');
if not public.aiu_combat_server_enabled() then raise exception 'Combat server not activated'; end if;
select * into strict s from public.player_saves where user_id=u for update;
if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
d:=s.save_data; g:=d->'progression';
if not coalesce(g->'owned' ? p_agent,false) or not coalesce(g->'personnelTrees'->p_agent->'unlocked' ? p_trait,false) then raise exception 'Trait not unlocked'; end if;
select level into lv from public.aiu_personnel_trait_levels where user_id=u and agent_id=p_agent and trait_id=p_trait;
lv:=coalesce(lv,0);
if lv>=3 then raise exception 'Trait max'; end if;
select * into j from public.aiu_personnel_trait_research where user_id=u and agent_id=p_agent and trait_id=p_trait;
if p_action='start' then
if j.user_id is not null then raise exception 'Research already active'; end if; if (select count(*) from public.aiu_personnel_trait_research where user_id=u)+(select count(*) from jsonb_array_elements(coalesce(g->'development'->'jobs','[]'::jsonb)) x where x->>'kind'='trait') >= greatest(1,least(3,coalesce((g->'development'->'slots'->>'trait')::int,1))) then raise exception 'No free trait research slot'; end if;
tier:=split_part(p_trait,'-',2)::int+1;
terms:=public.aiu_personnel_upgrade_cost(tier,lv+1);
cr:=(terms->>'credits')::bigint; td:=(terms->>'tacticalData')::bigint;
if coalesce((d->'profile'->>'credits')::bigint,0)<cr or coalesce((g->>'tacticalData')::bigint,0)<td then raise exception 'Insufficient materials'; end if;
d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint-cr));
g:=jsonb_set(g,'{tacticalData}',to_jsonb((g->>'tacticalData')::bigint-td));
d:=jsonb_set(d,'{progression}',g);
insert into public.aiu_personnel_trait_research(user_id,agent_id,trait_id,target_level,started_at,completes_at) values(u,p_agent,p_trait,lv+1,t,t+make_interval(mins=>public.aiu_personnel_upgrade_duration(tier,lv+1)));
else
if j.user_id is null or j.target_level<>lv+1 or coalesce(public.aiu_personnel_boost_finish(j.completes_at,j.boost_updated,j.boost_until,t,j.boost_rate),j.completes_at)>t then raise exception 'Research not complete'; end if;
insert into public.aiu_personnel_trait_levels(user_id,agent_id,trait_id,level) values(u,p_agent,p_trait,lv+1) on conflict(user_id,agent_id,trait_id) do update set level=excluded.level;
delete from public.aiu_personnel_trait_research where user_id=u and agent_id=p_agent and trait_id=p_trait;
end if;
update public.player_saves set save_data=d where user_id=u returning save_version into v;
if v is distinct from p_version+1 then raise exception 'Save version update failed'; end if;
return jsonb_build_object('save_data',d,'save_version',v,'level',case when p_action='claim' then lv+1 else lv end);
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_trait_upgrade(p_version bigint, p_action text, p_agent text, p_trait text) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_trait_upgrade(p_version bigint, p_action text, p_agent text, p_trait text) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_trait_upgrade(p_request uuid, p_version bigint, p_action text, p_agent text, p_trait text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; r public.aiu_personnel_trait_receipts%rowtype; result jsonb;
begin
if u is null or p_request is null or p_version is null or p_version<0 then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_live_content('development');
select * into strict s from public.player_saves where user_id=u for update;
select * into r from public.aiu_personnel_trait_receipts where user_id=u and request_id=p_request;
if found then
if r.action is distinct from p_action or r.agent_id is distinct from p_agent or r.trait_id is distinct from p_trait or r.old_version is distinct from p_version then raise exception 'Request mismatch'; end if;
return jsonb_build_object('save_data',s.save_data,'save_version',s.save_version,'level',r.level,'duplicate',true);
end if;
result:=public.aiu_personnel_trait_upgrade(p_version,p_action,p_agent,p_trait);
insert into public.aiu_personnel_trait_receipts(user_id,request_id,action,agent_id,trait_id,old_version,new_version,level) values(u,p_request,p_action,p_agent,p_trait,p_version,(result->>'save_version')::bigint,(result->>'level')::smallint);
return result||jsonb_build_object('duplicate',false);
end $function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_trait_upgrade(p_request uuid, p_version bigint, p_action text, p_agent text, p_trait text) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_trait_upgrade(p_request uuid, p_version bigint, p_action text, p_agent text, p_trait text) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_upgrade_cost(p_tier integer, p_level integer)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$
select case when p_tier between 1 and 5 and p_level between 0 and 3 then
jsonb_build_object('credits',(array[500,1200,2500,4500,8000])[p_tier]*(array[2,3,5,8])[p_level+1]/2,'tacticalData',(array[1,3,6,12,20])[p_tier]*(array[1,2,3,5])[p_level+1]) end
$function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_upgrade_cost(p_tier integer, p_level integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_upgrade_cost(p_tier integer, p_level integer) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_personnel_upgrade_duration(p_tier integer, p_level integer)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$
select case when p_tier between 1 and 5 and p_level between 0 and 3 then
(array[15,60,360,1440,2880])[p_tier] * (array[1,2,4,8])[p_level+1] end
$function$;

REVOKE ALL ON FUNCTION public.aiu_personnel_upgrade_duration(p_tier integer, p_level integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_personnel_upgrade_duration(p_tier integer, p_level integer) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_research_live_preview_action(action text DEFAULT 'status'::text, research_id text DEFAULT NULL::text, target_slot integer DEFAULT NULL::integer, boost_rate integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid := auth.uid();
 s public.aiu_research_live%rowtype;
 
        c public.aiu_research_catalog%rowtype;
        ac public.aiu_advanced_research_policy%rowtype;
        advanced_id text;
        advanced_cost jsonb;
        advanced_credits bigint;
        advanced_cores bigint;
        
 t bigint := floor(extract(epoch from now())*1000)::bigint;
 today date := (now() at time zone 'Asia/Seoul')::date;
 j jsonb; active jsonb := '[]'; remaining bigint; last_tick bigint;
 rate integer; until_ms bigint; cost integer; lv integer; idx integer;
 duration_ms bigint; pos integer; slot_no integer; required_sector integer; required_count integer; core_cost integer;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if action is null or action not in ('status','start','credit','boost','unlock') then raise exception 'Unknown action'; end if;
 select * into strict s from public.aiu_research_live where user_id=u for update;
 if not exists(select 1 from public.player_saves p where p.user_id=u and p.save_version=s.source_version) then raise exception 'Staged save is stale'; end if;
 t:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 today:=(clock_timestamp() at time zone 'Asia/Seoul')::date;
 if s.day<>today then s.day:=today; s.credit_uses:=0; s.boost_hours:=0; end if;
 for j in select value from jsonb_array_elements(s.jobs) loop
   last_tick:=(j->>'updated')::bigint;
   rate:=(j->>'rate')::integer;
   until_ms:=(j->>'until')::bigint;
   remaining:=greatest(0,(j->>'remaining')::bigint-greatest(0,t-last_tick)-greatest(0,least(t,until_ms)-last_tick)*(rate-1));
   if remaining=0 then
     s.levels:=jsonb_set(s.levels,array[j->>'id'],to_jsonb((j->>'level')::integer),true);
   else
     j:=j||jsonb_build_object('remaining',remaining,'updated',greatest(t,last_tick),'rate',case when until_ms>t then rate else 1 end,'until',case when until_ms>t then until_ms else 0 end);
     active:=active||jsonb_build_array(j);
   end if;
 end loop;
 s.jobs:=active;
 
        if action='start' then

          -- ADVANCED RESEARCH / SHARED SLOT

          if left(research_id,4) = 'adv:' then

            if not public.aiu_combat_server_enabled()
            then
              raise exception
                'Advanced research server not activated';
            end if;

            advanced_id :=
                substring(research_id from 5);

            select *
            into ac

            from public.aiu_advanced_research_policy AS ap
         where ap.research_id = advanced_id
           and ap.enabled

            for share;

            if not found then

              raise exception
                'Unknown or disabled advanced research';

            end if;

            if public.aiu_combat_combined_sector(u)
                < ac.required_sector

            then
              raise exception
                'Advanced research sector locked';
            end if;

            lv := public.aiu_growth_safe_integer(

                coalesce(
                    s.levels->research_id,
                    '0'::jsonb
                )

            )::integer;

            if lv < 0
            or lv >= ac.max_level

            or jsonb_array_length(s.jobs)
                >= s.slots

            or exists (

                select 1

                from jsonb_array_elements(s.jobs) x

                where x->>'id' = research_id

            ) then

              raise exception
                'Advanced research unavailable';

            end if;

            advanced_cost :=
                public.aiu_advanced_research_cost(
                    advanced_id,
                    lv
                );

            advanced_credits :=
                (advanced_cost->>'credits')::bigint;

            advanced_cores :=
                (advanced_cost->>'cores')::bigint;

            if s.credits < advanced_credits then

              raise exception
                'Insufficient credits';

            end if;

            if s.cores < advanced_cores then

              raise exception
                'Insufficient cores';

            end if;

            select min(n)

            into slot_no

            from generate_series(
                0,
                s.slots-1
            ) n

            where not exists (

                select 1

                from jsonb_array_elements(s.jobs) x

                where (x->>'slot')::integer = n

            );

            if slot_no is null then
              raise exception
                'No free research slot';
            end if;

            duration_ms :=
                public.aiu_advanced_research_duration(

                    advanced_id,

                    lv,

                    coalesce(
                        (s.levels->>'labSpeed')::integer,
                        0
                    )

                );

            s.credits :=
                s.credits - advanced_credits;

            s.cores :=
                s.cores - advanced_cores;

            s.jobs := s.jobs ||

                jsonb_build_array(

                    jsonb_build_object(

                        'id', research_id,

                        'slot', slot_no,

                        'level', lv+1,

                        'total', duration_ms,

                        'remaining', duration_ms,

                        'updated', t,

                        'rate', 1,

                        'until', 0

                    )

                );

          else

            -- ORIGINAL BASIC RESEARCH

        
   select * into c from public.aiu_research_catalog where id=research_id;
   if not found then raise exception 'Unknown research'; end if;
   lv:=coalesce((s.levels->>research_id)::integer,0);
   if lv>=c.max_level or jsonb_array_length(s.jobs)>=s.slots or exists(select 1 from jsonb_array_elements(s.jobs) x where x->>'id'=research_id) then raise exception 'Research unavailable'; end if;
   cost:=c.base_cost+lv*c.step_cost;
   if c.currency='CR' then
     if s.credits<cost then raise exception 'Insufficient credits'; end if;
     s.credits:=s.credits-cost;
   else
     if s.cores<cost then raise exception 'Insufficient cores'; end if;
     s.cores:=s.cores-cost;
   end if;
   select min(n) into slot_no from generate_series(0,s.slots-1) n where not exists(select 1 from jsonb_array_elements(s.jobs) x where (x->>'slot')::integer=n);
   duration_ms:=ceil((case c.id when 'damage' then 1800 when 'coolBoost' then 10800 when 'rangeBoost' then 5400 when 'health' then 900 when 'speed' then 1200 when 'armor' then 10800 when 'xpBoost' then 14400 when 'creditsBoost' then 7200 when 'magnet' then 1800 when 'recovery' then 7200 when 'coreBoost' then 10800 when 'enemyBoost' then 900 when 'eliteBoost' then 3600 when 'bossDamage' then 3600 when 'eliteDamage' then 2700 when 'startingXp' then 1800 when 'labSpeed' then 14400 else 1800 end)*power(1.55::numeric,lv)*power(.95::numeric,coalesce((s.levels->>'labSpeed')::integer,0)))::bigint*1000;
   s.jobs:=s.jobs||jsonb_build_array(jsonb_build_object('id',research_id,'slot',slot_no,'level',lv+1,'total',duration_ms,'remaining',duration_ms,'updated',t,'rate',1,'until',0));
 
          end if;

        elsif action='unlock' then
        
   if s.slots>=5 or target_slot is distinct from s.slots then raise exception 'Slot unavailable'; end if;
   required_sector:=(array[0,1,2,4])[s.slots];
   required_count:=(array[0,15,35,60])[s.slots];
   cost:=(array[1000,3000,6000,10000])[s.slots];
   core_cost:=(array[0,5,15,30])[s.slots];
   if not (required_sector=any(s.cleared_sectors))
      or (select coalesce(sum((s.levels->>rc.id)::integer),0) from public.aiu_research_catalog rc)<required_count
      or s.credits<cost or s.cores<core_cost then raise exception 'Slot requirements unmet'; end if;
   s.credits:=s.credits-cost; s.cores:=s.cores-core_cost; s.slots:=s.slots+1;
 elsif action in ('credit','boost') then
   select ord::integer-1,value into pos,j from jsonb_array_elements(s.jobs) with ordinality a(value,ord) where (value->>'slot')::integer=target_slot;
   if not found then raise exception 'No active research'; end if;
   if action='credit' then
     if s.credit_uses>=3 then raise exception 'Daily limit'; end if;
     cost:= (array[100,200,400])[s.credit_uses+1];
     if s.credits<cost then raise exception 'Insufficient credits'; end if;
     s.credits:=s.credits-cost; s.credit_uses:=s.credit_uses+1;
     remaining:=greatest(0,(j->>'remaining')::bigint-600000);
     if remaining=0 then
       s.levels:=jsonb_set(s.levels,array[j->>'id'],to_jsonb((j->>'level')::integer),true);
       s.jobs:=s.jobs-pos;
     else
       s.jobs:=jsonb_set(s.jobs,array[pos::text],j||jsonb_build_object('remaining',remaining));
     end if;
   else
     cost:=case boost_rate when 2 then 20 when 3 then 50 when 5 then 100 else null end;
     rate:=(j->>'rate')::integer; until_ms:=(j->>'until')::bigint;
     if cost is null or s.boost_hours>=6 or s.prisms<cost or (rate<>1 and rate<>boost_rate) or greatest(0,until_ms-t)+3600000>43200000 then raise exception 'Boost unavailable'; end if;
     s.prisms:=s.prisms-cost; s.boost_hours:=s.boost_hours+1;
     s.jobs:=jsonb_set(s.jobs,array[pos::text],j||jsonb_build_object('rate',boost_rate,'until',greatest(t,until_ms)+3600000));
   end if;
 end if;
 update public.aiu_research_live set credits=s.credits,cores=s.cores,prisms=s.prisms,levels=s.levels,jobs=s.jobs,day=s.day,credit_uses=s.credit_uses,boost_hours=s.boost_hours,slots=s.slots where user_id=u;
 return to_jsonb(s)-'user_id';
end;
$function$;

REVOKE ALL ON FUNCTION public.aiu_research_live_preview_action(action text, research_id text, target_slot integer, boost_rate integer) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.aiu_research_pilot_action(action text DEFAULT 'status'::text, research_id text DEFAULT NULL::text, target_slot integer DEFAULT NULL::integer, boost_rate integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid := auth.uid();
 s public.aiu_research_pilot%rowtype;
 c public.aiu_research_catalog%rowtype;
 t bigint := floor(extract(epoch from now())*1000)::bigint;
 today date := (now() at time zone 'Asia/Seoul')::date;
 j jsonb; active jsonb := '[]'; remaining bigint; last_tick bigint;
 rate integer; until_ms bigint; cost integer; lv integer; idx integer;
 duration_ms bigint; pos integer; slot_no integer;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if action is null or action not in ('status','start','credit','boost') then raise exception 'Unknown action'; end if;
 insert into public.aiu_research_pilot(user_id) values(u) on conflict do nothing;
 select * into strict s from public.aiu_research_pilot where user_id=u for update;
 if s.day<>today then s.day:=today; s.credit_uses:=0; s.boost_hours:=0; end if;
 for j in select value from jsonb_array_elements(s.jobs) loop
   last_tick:=(j->>'updated')::bigint;
   rate:=(j->>'rate')::integer;
   until_ms:=(j->>'until')::bigint;
   remaining:=greatest(0,(j->>'remaining')::bigint-greatest(0,t-last_tick)-greatest(0,least(t,until_ms)-last_tick)*(rate-1));
   if remaining=0 then
     s.levels:=jsonb_set(s.levels,array[j->>'id'],to_jsonb((j->>'level')::integer),true);
   else
     j:=j||jsonb_build_object('remaining',remaining,'updated',greatest(t,last_tick),'rate',case when until_ms>t then rate else 1 end,'until',case when until_ms>t then until_ms else 0 end);
     active:=active||jsonb_build_array(j);
   end if;
 end loop;
 s.jobs:=active;
 if action='start' then
   select * into c from public.aiu_research_catalog where id=research_id;
   if not found then raise exception 'Unknown research'; end if;
   lv:=coalesce((s.levels->>research_id)::integer,0);
   if lv>=c.max_level or jsonb_array_length(s.jobs)>=s.slots or exists(select 1 from jsonb_array_elements(s.jobs) x where x->>'id'=research_id) then raise exception 'Research unavailable'; end if;
   cost:=c.base_cost+lv*c.step_cost;
   if c.currency='CR' then
     if s.credits<cost then raise exception 'Insufficient credits'; end if;
     s.credits:=s.credits-cost;
   else
     if s.cores<cost then raise exception 'Insufficient cores'; end if;
     s.cores:=s.cores-cost;
   end if;
   select min(n) into slot_no from generate_series(0,s.slots-1) n where not exists(select 1 from jsonb_array_elements(s.jobs) x where (x->>'slot')::integer=n);
   duration_ms:=ceil((case when c.currency='CORE' then 1800 else 300 end)*power(1.55::numeric,lv)*power(.95::numeric,coalesce((s.levels->>'labSpeed')::integer,0)))::bigint*1000;
   s.jobs:=s.jobs||jsonb_build_array(jsonb_build_object('id',research_id,'slot',slot_no,'level',lv+1,'total',duration_ms,'remaining',duration_ms,'updated',t,'rate',1,'until',0));
 elsif action in ('credit','boost') then
   select ord::integer-1,value into pos,j from jsonb_array_elements(s.jobs) with ordinality a(value,ord) where (value->>'slot')::integer=target_slot;
   if not found then raise exception 'No active research'; end if;
   if action='credit' then
     if s.credit_uses>=3 then raise exception 'Daily limit'; end if;
     cost:= (array[100,200,400])[s.credit_uses+1];
     if s.credits<cost then raise exception 'Insufficient credits'; end if;
     s.credits:=s.credits-cost; s.credit_uses:=s.credit_uses+1;
     remaining:=greatest(0,(j->>'remaining')::bigint-600000);
     if remaining=0 then
       s.levels:=jsonb_set(s.levels,array[j->>'id'],to_jsonb((j->>'level')::integer),true);
       s.jobs:=s.jobs-pos;
     else
       s.jobs:=jsonb_set(s.jobs,array[pos::text],j||jsonb_build_object('remaining',remaining));
     end if;
   else
     cost:=case boost_rate when 2 then 20 when 3 then 50 when 5 then 100 else null end;
     rate:=(j->>'rate')::integer; until_ms:=(j->>'until')::bigint;
     if cost is null or s.boost_hours>=6 or s.prisms<cost or (rate<>1 and rate<>boost_rate) or greatest(0,until_ms-t)+3600000>43200000 then raise exception 'Boost unavailable'; end if;
     s.prisms:=s.prisms-cost; s.boost_hours:=s.boost_hours+1;
     s.jobs:=jsonb_set(s.jobs,array[pos::text],j||jsonb_build_object('rate',boost_rate,'until',greatest(t,until_ms)+3600000));
   end if;
 end if;
 update public.aiu_research_pilot set credits=s.credits,cores=s.cores,prisms=s.prisms,levels=s.levels,jobs=s.jobs,day=s.day,credit_uses=s.credit_uses,boost_hours=s.boost_hours where user_id=u;
 return to_jsonb(s)-'user_id';
end;
$function$;

REVOKE ALL ON FUNCTION public.aiu_research_pilot_action(action text, research_id text, target_slot integer, boost_rate integer) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_research_pilot_action(action text, research_id text, target_slot integer, boost_rate integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.aiu_reward_policy_record_history()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_limits jsonb := jsonb_build_object('credits', NEW.max_credits, 'cores', NEW.max_cores, 'alloy', NEW.max_alloy, 'tacticalData', NEW.max_data, 'residualCore', NEW.max_residual, 'prisms', 1);
        v_old jsonb;
BEGIN
    SELECT h.limits INTO v_old FROM public.aiu_combat_reward_policy_history h
     WHERE h.operation = NEW.operation AND h.sector = NEW.sector AND h.difficulty = NEW.difficulty AND h.policy_version = NEW.policy_version;
    IF FOUND THEN
        IF v_old IS DISTINCT FROM v_limits THEN RAISE EXCEPTION 'Reward policy version % already recorded with different limits', NEW.policy_version; END IF;
    ELSE
        INSERT INTO public.aiu_combat_reward_policy_history (operation, sector, difficulty, policy_version, limits)
        VALUES (NEW.operation, NEW.sector, NEW.difficulty, NEW.policy_version, v_limits);
    END IF;
    RETURN NULL;
END $function$;

REVOKE ALL ON FUNCTION public.aiu_reward_policy_record_history() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_reward_policy_record_history() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_reward_policy_version_bump()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
    IF (NEW.max_credits, NEW.max_cores, NEW.max_alloy, NEW.max_data, NEW.max_residual)
       IS DISTINCT FROM (OLD.max_credits, OLD.max_cores, OLD.max_alloy, OLD.max_data, OLD.max_residual)
       AND NEW.policy_version <= OLD.policy_version THEN
        NEW.policy_version := OLD.policy_version + 1;
    END IF;
    IF NEW.policy_version < OLD.policy_version THEN RAISE EXCEPTION 'Reward policy version cannot go backwards'; END IF;
    RETURN NEW;
END $function$;

REVOKE ALL ON FUNCTION public.aiu_reward_policy_version_bump() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_reward_policy_version_bump() TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_run_begin_with_supplies(p_request uuid, p_agent text, p_operation text, p_sector integer, p_difficulty integer, p_expected_version bigint, p_supplies jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    u uuid := auth.uid();

    s public.player_saves%ROWTYPE;

    receipt public.aiu_combat_supply_receipts%ROWTYPE;

    existing_run public.aiu_run_audit%ROWTYPE;

    v_requested jsonb;

    v_consumed jsonb := '{}'::jsonb;

    v_stock jsonb;

    v_before jsonb;

    v_after jsonb;

    v_shop jsonb;

    v_save jsonb;

    v_key text;

    v_qty integer;

    v_version bigint;

    v_result jsonb;

    v_run uuid;

BEGIN

    -- 06. AUTHENTICATION AND INPUT VALIDATION

    IF u IS NULL THEN
        RAISE EXCEPTION
            'Authentication required';
    END IF;

    IF p_request IS NULL
       OR p_agent IS NULL
       OR p_operation IS NULL
       OR p_sector IS NULL
       OR p_difficulty IS NULL
       OR p_expected_version IS NULL
       OR p_expected_version < 0
    THEN
        RAISE EXCEPTION
            'Invalid combat request';
    END IF;

    IF jsonb_typeof(p_supplies)
        IS DISTINCT FROM 'array'
    THEN
        RAISE EXCEPTION
            'Invalid supply selection';
    END IF;

    IF jsonb_array_length(p_supplies) > 4 THEN
        RAISE EXCEPTION
            'Too many selected supplies';
    END IF;


    -- 07. VALIDATE SUPPLY IDENTIFIERS

    IF EXISTS (

        SELECT 1

        FROM jsonb_array_elements(p_supplies) AS x(value)

        WHERE jsonb_typeof(x.value) <> 'string'

           OR x.value #>> '{}' NOT IN (

               'heal',
               'ammo',
               'scan',
               'artifact'

           )

    ) THEN
        RAISE EXCEPTION
            'Unknown combat supply';
    END IF;

    IF (
        SELECT COUNT(DISTINCT x.value)
        FROM jsonb_array_elements(p_supplies) AS x(value)
    ) <> jsonb_array_length(p_supplies)
    THEN
        RAISE EXCEPTION
            'Duplicate supply selection';
    END IF;


    -- Canonicalize selection order.

    SELECT coalesce(
        jsonb_agg(x.value ORDER BY x.value),
        '[]'::jsonb
    )
    INTO v_requested

    FROM jsonb_array_elements(p_supplies) AS x(value);


    -- 08. SHARED ACCOUNT TRANSACTION LOCK

    PERFORM pg_advisory_xact_lock(
        hashtextextended(u::text, 401)
    );

    IF NOT public.aiu_combat_server_enabled() THEN
        RAISE EXCEPTION
            'Combat server not activated';
    END IF;


    -- 09. LOCK CANONICAL SAVE

    SELECT *
    INTO STRICT s

    FROM public.player_saves

    WHERE user_id = u

    FOR UPDATE;


    -- 10. CHECK EXISTING SUPPLY RECEIPT

    SELECT *
    INTO receipt

    FROM public.aiu_combat_supply_receipts

    WHERE user_id = u
      AND request_id = p_request;


    IF FOUND THEN

        IF receipt.agent IS DISTINCT FROM p_agent

        OR receipt.operation IS DISTINCT FROM p_operation

        OR receipt.sector IS DISTINCT FROM p_sector

        OR receipt.difficulty IS DISTINCT FROM p_difficulty

        OR receipt.old_save_version
            IS DISTINCT FROM p_expected_version

        OR receipt.requested_supplies
            IS DISTINCT FROM v_requested

        THEN

            RAISE EXCEPTION
                'Combat supply request payload mismatch';

        END IF;


        SELECT *
        INTO STRICT existing_run

        FROM public.aiu_run_audit

        WHERE run_id = receipt.run_id
          AND user_id = u;


        -- Return existing result without consuming again.

        v_result := public.aiu_run_begin_v2(

            p_request,

            p_agent,

            p_operation,

            p_sector,

            p_difficulty,

            receipt.new_save_version

        );


        IF v_result->>'run_id'
            IS DISTINCT FROM receipt.run_id::text

        OR (
            v_result #>> '{snapshot,source_save_version}'
        )::bigint IS DISTINCT FROM receipt.new_save_version

        THEN

            RAISE EXCEPTION
                'Combat supply snapshot mismatch';

        END IF;


        RETURN v_result || jsonb_build_object(

            'success', true,

            'duplicate', true,

            'supply_managed', true,

            'supplies', receipt.consumed_supplies, 'personnel_levels', receipt.personnel_levels,

            'stock_after', receipt.stock_after,

            'source_save_version',
                receipt.old_save_version,

            'combat_save_version',
                receipt.new_save_version,

            'save_version', s.save_version,

            'save_data', s.save_data

        );

    END IF;


    -- 11. PREVENT REUSE OF OLD COMBAT REQUEST IDS

    IF EXISTS (

        SELECT 1

        FROM public.aiu_run_audit

        WHERE user_id = u

          AND request_id = p_request

    ) THEN

        RAISE EXCEPTION
            'Combat request already used';

    END IF;


    -- 12. PROTECT OPEN COMBAT AND SAVE VERSION

    PERFORM public.aiu_require_combat_idle(u);

    IF s.save_version
        IS DISTINCT FROM p_expected_version
    THEN

        RAISE EXCEPTION
            'Save version conflict';

    END IF;


    -- 13. READ CANONICAL STOCK

    v_save := s.save_data;

    IF jsonb_typeof(v_save->'progression')
        IS DISTINCT FROM 'object'
    THEN
        RAISE EXCEPTION
            'Invalid player progression';
    END IF;

    v_shop := coalesce(
        v_save #> '{progression,shop}',
        '{}'::jsonb
    );

    IF jsonb_typeof(v_shop)
        IS DISTINCT FROM 'object'
    THEN
        RAISE EXCEPTION
            'Invalid shop data';
    END IF;

    v_stock := coalesce(
        v_shop->'stock',
        '{}'::jsonb
    );

    IF jsonb_typeof(v_stock)
        IS DISTINCT FROM 'object'
    THEN
        RAISE EXCEPTION
            'Invalid supply stock';
    END IF;


    v_before := v_stock;
    v_after := v_stock;


    -- 14. VALIDATE AND DEDUCT SELECTED STOCK

    FOR v_key IN

        SELECT jsonb_array_elements_text(v_requested)

    LOOP

        IF NOT (v_after ? v_key) THEN

            RAISE EXCEPTION
                'Insufficient combat supply: %',
                v_key;

        END IF;

        IF jsonb_typeof(v_after->v_key) <> 'number'

        OR (v_after->>v_key) !~ '^[0-9]+$'

        THEN

            RAISE EXCEPTION
                'Invalid combat supply balance';

        END IF;

        IF (v_after->>v_key)::numeric > 10 THEN

            RAISE EXCEPTION
                'Invalid combat supply capacity';

        END IF;

        v_qty := (v_after->>v_key)::integer;

        IF v_qty < 1 THEN

            RAISE EXCEPTION
                'Insufficient combat supply: %',
                v_key;

        END IF;


        v_after := jsonb_set(

            v_after,

            ARRAY[v_key],

            to_jsonb(v_qty - 1),

            true

        );


        v_consumed := v_consumed || jsonb_build_object(

            v_key,

            1

        );

    END LOOP;


    -- 15. SAVE CONSUMED INVENTORY
    -- The combat snapshot captures the new version.

    v_version := s.save_version;

    IF jsonb_array_length(v_requested) > 0 THEN

        v_shop := v_shop || jsonb_build_object(
            'stock', v_after
        );

        v_save := jsonb_set(

            v_save,

            '{progression,shop}',

            v_shop,

            true

        );


        UPDATE public.player_saves

        SET save_data = v_save

        WHERE user_id = u

        RETURNING *

        INTO STRICT s;


        v_version := s.save_version;

        IF v_version <> p_expected_version + 1 THEN

            RAISE EXCEPTION
                'Unexpected supply save version';

        END IF;

        IF s.save_data #> '{progression,shop,stock}'
            IS DISTINCT FROM v_after
        THEN

            RAISE EXCEPTION
                'Supply inventory update mismatch';

        END IF;

    END IF;


    -- 16. BEGIN SERVER COMBAT
    -- Any error rolls back the stock deduction.

    v_result := public.aiu_run_begin_v2(

        p_request,

        p_agent,

        p_operation,

        p_sector,

        p_difficulty,

        v_version

    );


    v_run := (v_result->>'run_id')::uuid;


    IF v_run IS NULL

    OR v_result->>'status'
        IS DISTINCT FROM 'open'

    OR v_result->>'duplicate'
        IS DISTINCT FROM 'false'

    OR (
        v_result #>> '{snapshot,source_save_version}'
    )::bigint IS DISTINCT FROM v_version

    THEN

        RAISE EXCEPTION
            'Supply combat approval failed';

    END IF;


    -- 17. CREATE IMMUTABLE SUPPLY RECEIPT

    INSERT INTO public.aiu_combat_supply_receipts (

        run_id,

        user_id,

        request_id,

        agent,

        operation,

        sector,

        difficulty,

        requested_supplies,

        consumed_supplies,

        stock_before,

        stock_after,

        old_save_version,

        new_save_version, personnel_levels

    )

    VALUES (

        v_run,

        u,

        p_request,

        p_agent,

        p_operation,

        p_sector,

        p_difficulty,

        v_requested,

        v_consumed,

        v_before,

        v_after,

        p_expected_version,

        v_version, coalesce((select jsonb_object_agg(trait_id,level) from public.aiu_personnel_trait_levels where user_id=u and agent_id=p_agent),'{}'::jsonb)) RETURNING * INTO STRICT receipt;


     
-- 18. RETURN SERVER-APPROVED SUPPLIES

    RETURN v_result || jsonb_build_object(

        'success', true,

        'supply_managed', true,

        'supplies', v_consumed, 'personnel_levels', receipt.personnel_levels,

        'stock_after', v_after,

        'source_save_version', p_expected_version,

        'combat_save_version', v_version,

        'save_data', s.save_data,

        'save_version', v_version

    );

END;

$function$;

REVOKE ALL ON FUNCTION public.aiu_run_begin_with_supplies(p_request uuid, p_agent text, p_operation text, p_sector integer, p_difficulty integer, p_expected_version bigint, p_supplies jsonb) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_run_begin_with_supplies(p_request uuid, p_agent text, p_operation text, p_sector integer, p_difficulty integer, p_expected_version bigint, p_supplies jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.aiu_tactical_module_equip(p_module text, p_slot integer, p_revision bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform public.aiu_tactical_module_status();
 select * into a from public.aiu_tactical_module_accounts where user_id=uid for update;
 if p_revision is distinct from a.revision then raise exception 'Module revision conflict'; end if;
 if p_slot is null or p_slot<1 or p_slot>a.slot_count then raise exception 'Invalid module slot'; end if;
 if p_module is not null and not exists(select 1 from public.aiu_tactical_module_inventory where user_id=uid and module_id=p_module) then raise exception 'Module not owned'; end if;
 if p_module is not null and exists(select 1 from public.aiu_tactical_module_inventory where user_id=uid and module_id=p_module and equipped_slot=p_slot) then return public.aiu_tactical_module_status(); end if;
 if p_module is null and not exists(select 1 from public.aiu_tactical_module_inventory where user_id=uid and equipped_slot=p_slot) then return public.aiu_tactical_module_status(); end if;
 update public.aiu_tactical_module_inventory set equipped_slot=null where user_id=uid and (equipped_slot=p_slot or module_id=p_module);
 if p_module is not null then update public.aiu_tactical_module_inventory set equipped_slot=p_slot where user_id=uid and module_id=p_module; end if;
 update public.aiu_tactical_module_accounts set revision=revision+1 where user_id=uid;
 return public.aiu_tactical_module_status();
end $function$;

REVOKE ALL ON FUNCTION public.aiu_tactical_module_equip(p_module text, p_slot integer, p_revision bigint) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_tactical_module_equip(p_module text, p_slot integer, p_revision bigint) TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_tactical_module_equip(p_module text, p_slot integer, p_revision bigint) TO service_role;

CREATE OR REPLACE FUNCTION public.aiu_tactical_module_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); created uuid; result jsonb;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.player_saves where user_id=uid) then raise exception 'Player save required'; end if;
 insert into public.aiu_tactical_module_accounts(user_id) values(uid)
 on conflict(user_id) do nothing returning user_id into created;
 if created is not null then
  insert into public.aiu_tactical_module_inventory(user_id,module_id,equipped_slot)
  values(uid,'fire',1),(uid,'health',2),(uid,'magnet',3);
 end if;
 select jsonb_build_object('slots',a.slot_count,'revision',a.revision,
  'owned',coalesce((select jsonb_agg(i.module_id order by i.module_id) from public.aiu_tactical_module_inventory i where i.user_id=uid),'[]'::jsonb),
  'equipped',coalesce((select jsonb_agg(i.module_id order by i.equipped_slot) from public.aiu_tactical_module_inventory i where i.user_id=uid and i.equipped_slot is not null),'[]'::jsonb),
  'slot_map',coalesce((select jsonb_object_agg(i.equipped_slot::text,i.module_id) from public.aiu_tactical_module_inventory i where i.user_id=uid and i.equipped_slot is not null),'{}'::jsonb),
  'levels',coalesce((select jsonb_object_agg(i.module_id,i.level) from public.aiu_tactical_module_inventory i where i.user_id=uid),'{}'::jsonb))
 into result from public.aiu_tactical_module_accounts a where a.user_id=uid;
 return result;
end $function$;

REVOKE ALL ON FUNCTION public.aiu_tactical_module_status() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.aiu_tactical_module_status() TO authenticated;

GRANT EXECUTE ON FUNCTION public.aiu_tactical_module_status() TO service_role;

CREATE INDEX aiu_combat_checkpoints_user_idx ON public.aiu_combat_checkpoints USING btree (user_id);

CREATE INDEX aiu_combat_recovery_receipts_user_idx ON public.aiu_combat_recovery_receipts USING btree (user_id);

CREATE INDEX aiu_combat_run_sessions_user_idx ON public.aiu_combat_run_sessions USING btree (user_id);

CREATE INDEX aiu_field_supply_purchases_user_idx ON public.aiu_field_supply_purchases USING btree (user_id);

CREATE TRIGGER aiu_combat_checkpoints_guard BEFORE DELETE OR UPDATE ON public.aiu_combat_checkpoints FOR EACH ROW EXECUTE FUNCTION aiu_guard_combat_checkpoints();

CREATE TRIGGER aiu_combat_run_sessions_guard BEFORE DELETE OR UPDATE ON public.aiu_combat_run_sessions FOR EACH ROW EXECUTE FUNCTION aiu_guard_combat_run_sessions();

CREATE TRIGGER aiu_combat_recovery_receipts_guard BEFORE DELETE OR UPDATE ON public.aiu_combat_recovery_receipts FOR EACH ROW EXECUTE FUNCTION aiu_guard_combat_recovery_receipts();

CREATE TRIGGER aiu_field_supply_purchases_guard BEFORE DELETE OR UPDATE ON public.aiu_field_supply_purchases FOR EACH ROW EXECUTE FUNCTION aiu_guard_field_supply_purchases();

