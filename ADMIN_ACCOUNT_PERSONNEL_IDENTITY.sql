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

$function$
