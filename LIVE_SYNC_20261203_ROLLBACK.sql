-- LIVE_SYNC_20261203 되돌리기

BEGIN;

SET LOCAL check_function_bodies = off;

DROP TRIGGER IF EXISTS aiu_combat_checkpoints_guard ON public.aiu_combat_checkpoints;

DROP TRIGGER IF EXISTS aiu_combat_run_sessions_guard ON public.aiu_combat_run_sessions;

DROP TRIGGER IF EXISTS aiu_combat_recovery_receipts_guard ON public.aiu_combat_recovery_receipts;

DROP TRIGGER IF EXISTS aiu_field_supply_purchases_guard ON public.aiu_field_supply_purchases;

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
   if j is not null or (select count(*) from jsonb_array_elements(jobs) x where x->>'kind'=p_kind)>=slot_count then raise exception 'No free slot or duplicate job';end if;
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
     rate:=substring(p_method from 2)::int;balance:=case rate when 2 then 10 when 3 then 25 else 60 end;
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

            IF jsonb_array_length(equipped) >= 5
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


        result := public.aiu_development_action(

            p_expected_version,

            request_action,

            p_payload->>'kind',

            p_payload->>'agent',

            p_payload->>'id',

            p_payload->>'method'

        );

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

CREATE OR REPLACE FUNCTION public.aiu_guard_reward_policy_history()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
    IF TG_OP = 'TRUNCATE' OR TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'Reward policy history is immutable';
    END IF;
    IF NEW.operation IS DISTINCT FROM OLD.operation OR NEW.sector IS DISTINCT FROM OLD.sector
       OR NEW.difficulty IS DISTINCT FROM OLD.difficulty OR NEW.policy_version IS DISTINCT FROM OLD.policy_version
       OR NEW.limits IS DISTINCT FROM OLD.limits OR NEW.recorded_at IS DISTINCT FROM OLD.recorded_at
       OR (OLD.revoked AND NOT NEW.revoked) THEN
        RAISE EXCEPTION 'Reward policy history is immutable';
    END IF;
    RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.aiu_my_combat_transaction_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    u uuid := auth.uid();

    v_run jsonb;

    v_active boolean;

BEGIN

    IF u IS NULL THEN

        RAISE EXCEPTION
            'Authentication required';

    END IF;


    SELECT jsonb_build_object(

        'run_id', r.run_id,

        'agent', r.agent,

        'operation', r.operation,

        'sector', r.sector,

        'difficulty', r.difficulty,

        'started_at', r.started_at,

        'source_save_version',
            s.source_save_version,

        'policy_version',
            s.policy_version

    )

    INTO v_run

    FROM public.aiu_run_audit AS r

    JOIN public.aiu_combat_run_snapshots AS s

        ON s.run_id = r.run_id

       AND s.user_id = r.user_id

    WHERE r.user_id = u

      AND r.status = 'open'

      AND r.finished_at IS NULL

    ORDER BY r.started_at DESC

    LIMIT 1;


    v_active :=
        public.aiu_combat_server_enabled();


    RETURN jsonb_build_object(

        'success', true,

        'server_managed', v_active,

        'combat_in_progress',
            v_run IS NOT NULL,

        'mutation_blocked',
            v_run IS NOT NULL,

        'recovery_required',
            v_run IS NOT NULL
            AND NOT v_active,

        'run', v_run

    );

END;

$function$;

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
     cost:=case boost_rate when 2 then 10 when 3 then 25 when 5 then 60 else null end;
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
     cost:=case boost_rate when 2 then 10 when 3 then 25 when 5 then 60 else null end;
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

CREATE OR REPLACE FUNCTION public.aiu_reward_policy_record_history()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_limits jsonb := jsonb_build_object('credits', NEW.max_credits, 'cores', NEW.max_cores, 'alloy', NEW.max_alloy,
                                             'tacticalData', NEW.max_data, 'residualCore', NEW.max_residual, 'prisms', 1);
        v_old jsonb;
BEGIN
    SELECT h.limits INTO v_old FROM public.aiu_combat_reward_policy_history h
     WHERE h.operation = NEW.operation AND h.sector = NEW.sector AND h.difficulty = NEW.difficulty AND h.policy_version = NEW.policy_version;
    IF FOUND THEN
        IF v_old IS DISTINCT FROM v_limits THEN
            RAISE EXCEPTION 'Reward policy version % already recorded with different limits', NEW.policy_version;
        END IF;
    ELSE
        INSERT INTO public.aiu_combat_reward_policy_history (operation, sector, difficulty, policy_version, limits)
        VALUES (NEW.operation, NEW.sector, NEW.difficulty, NEW.policy_version, v_limits);
    END IF;
    RETURN NULL;
END $function$;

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
    IF NEW.policy_version < OLD.policy_version THEN
        RAISE EXCEPTION 'Reward policy version cannot go backwards';
    END IF;
    RETURN NEW;
END $function$;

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

            'supplies', receipt.consumed_supplies,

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

        new_save_version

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

        v_version

    );


    -- 18. RETURN SERVER-APPROVED SUPPLIES

    RETURN v_result || jsonb_build_object(

        'success', true,

        'supply_managed', true,

        'supplies', v_consumed,

        'stock_after', v_after,

        'source_save_version', p_expected_version,

        'combat_save_version', v_version,

        'save_data', s.save_data,

        'save_version', v_version

    );

END;

$function$;

DROP FUNCTION IF EXISTS public.aiu_admin_review_queue();

DROP FUNCTION IF EXISTS public.aiu_admin_wallet_amount_check();

DROP FUNCTION IF EXISTS public.aiu_admin_wallet_integrity();

DROP FUNCTION IF EXISTS public.aiu_admin_wallet_provenance();

DROP FUNCTION IF EXISTS public.aiu_combat_checkpoint_json(c aiu_combat_checkpoints);

DROP FUNCTION IF EXISTS public.aiu_combat_checkpoint_latest(p_run uuid);

DROP FUNCTION IF EXISTS public.aiu_combat_checkpoint_save(p_run uuid, p_epoch integer, p_seq integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint, p_extra_cores integer);

DROP FUNCTION IF EXISTS public.aiu_combat_recover_settle(p_run uuid, p_expected_version bigint);

DROP FUNCTION IF EXISTS public.aiu_combat_resume(p_run uuid);

DROP FUNCTION IF EXISTS public.aiu_field_supply_purchase(p_run uuid, p_request uuid, p_offer text, p_earned integer, p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint);

DROP FUNCTION IF EXISTS public.aiu_field_supply_state(p_run uuid);

DROP FUNCTION IF EXISTS public.aiu_field_supply_status(p_run uuid);

DROP FUNCTION IF EXISTS public.aiu_guard_combat_checkpoints();

DROP FUNCTION IF EXISTS public.aiu_guard_combat_recovery_receipts();

DROP FUNCTION IF EXISTS public.aiu_guard_combat_run_sessions();

DROP FUNCTION IF EXISTS public.aiu_guard_field_supply_purchases();

DROP FUNCTION IF EXISTS public.aiu_personnel_boost_finish(p_finish timestamp with time zone, p_updated timestamp with time zone, p_until timestamp with time zone, p_now timestamp with time zone, p_rate integer);

DROP FUNCTION IF EXISTS public.aiu_personnel_boost_price(p_rate integer);

DROP FUNCTION IF EXISTS public.aiu_personnel_development_dispatch(p_version bigint, p_action text, p_kind text, p_agent text, p_id text, p_method text);

DROP FUNCTION IF EXISTS public.aiu_personnel_slot_action(p_request uuid, p_version bigint, p_action text, p_slot integer, p_agent text);

DROP FUNCTION IF EXISTS public.aiu_personnel_slot_status();

DROP FUNCTION IF EXISTS public.aiu_personnel_slot_terms(p_slot integer);

DROP FUNCTION IF EXISTS public.aiu_personnel_trait_accelerate(p_version bigint, p_agent text, p_trait text, p_method text);

DROP FUNCTION IF EXISTS public.aiu_personnel_trait_accelerate(p_request uuid, p_version bigint, p_agent text, p_trait text, p_method text);

DROP FUNCTION IF EXISTS public.aiu_personnel_trait_boost(p_version bigint, p_agent text, p_trait text, p_rate integer);

DROP FUNCTION IF EXISTS public.aiu_personnel_trait_boost(p_request uuid, p_version bigint, p_agent text, p_trait text, p_rate integer);

DROP FUNCTION IF EXISTS public.aiu_personnel_trait_status();

DROP FUNCTION IF EXISTS public.aiu_personnel_trait_upgrade(p_version bigint, p_action text, p_agent text, p_trait text);

DROP FUNCTION IF EXISTS public.aiu_personnel_trait_upgrade(p_request uuid, p_version bigint, p_action text, p_agent text, p_trait text);

DROP FUNCTION IF EXISTS public.aiu_personnel_upgrade_cost(p_tier integer, p_level integer);

DROP FUNCTION IF EXISTS public.aiu_personnel_upgrade_duration(p_tier integer, p_level integer);

DROP FUNCTION IF EXISTS public.aiu_tactical_module_equip(p_module text, p_slot integer, p_revision bigint);

DROP FUNCTION IF EXISTS public.aiu_tactical_module_status();

ALTER TABLE public.aiu_combat_supply_receipts DROP COLUMN IF EXISTS personnel_levels;

DROP TABLE IF EXISTS public.aiu_personnel_v2_test_accounts;

DROP TABLE IF EXISTS public.aiu_personnel_trait_research;

DROP TABLE IF EXISTS public.aiu_personnel_trait_receipts;

DROP TABLE IF EXISTS public.aiu_personnel_trait_levels;

DROP TABLE IF EXISTS public.aiu_personnel_trait_boost_receipts;

DROP TABLE IF EXISTS public.aiu_personnel_trait_acceleration_receipts;

DROP TABLE IF EXISTS public.aiu_personnel_slot_research;

DROP TABLE IF EXISTS public.aiu_personnel_slot_receipts;

DROP TABLE IF EXISTS public.aiu_personnel_slot_capacity;

DROP TABLE IF EXISTS public.aiu_combat_run_sessions;

DROP TABLE IF EXISTS public.aiu_combat_recovery_receipts;

DROP TABLE IF EXISTS public.aiu_combat_checkpoints;

DROP TABLE IF EXISTS public.aiu_field_supply_purchases;

DROP TABLE IF EXISTS public.aiu_field_supply_offers;

DROP TABLE IF EXISTS public.aiu_tactical_module_inventory;

DROP TABLE IF EXISTS public.aiu_tactical_module_accounts;

-- 바뀐 3개 트리거 함수 권한 원래대로

REVOKE ALL ON FUNCTION public.aiu_guard_reward_policy_history() FROM service_role;

REVOKE ALL ON FUNCTION public.aiu_reward_policy_record_history() FROM service_role;

REVOKE ALL ON FUNCTION public.aiu_reward_policy_version_bump() FROM service_role;

COMMIT;