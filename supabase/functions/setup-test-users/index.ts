import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const testUsers = [
      {
        email: 'member@fuego.com',
        password: 'fuego1234',
        name: 'Alex Rivera',
        tier: 'Gold Circle',
        points: 3200,
        referral_code: 'ALEX9Z4K',
        phone: '+1 (555) 000-0001',
        birthday: '1990-06-15',
      },
      {
        email: 'admin@fuego.com',
        password: 'fuego1234',
        name: 'Admin User',
        tier: 'Black Card',
        points: 12000,
        referral_code: 'ADMN0000',
        phone: '+1 (555) 000-0002',
        birthday: '1985-01-01',
      },
    ];

    const results = [];

    for (const u of testUsers) {
      // Delete existing user if present
      const { data: existing } = await supabaseAdmin.auth.admin.listUsers();
      const found = existing?.users?.find(x => x.email === u.email);
      if (found) {
        await supabaseAdmin.auth.admin.deleteUser(found.id);
      }

      // Create fresh via admin API
      const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
        email: u.email,
        password: u.password,
        email_confirm: true,
        user_metadata: { name: u.name },
      });

      if (createErr || !created?.user) {
        results.push({ email: u.email, status: 'error', error: createErr?.message });
        continue;
      }

      const userId = created.user.id;

      // Remove any stale member record for this email
      await supabaseAdmin.from('members').delete().eq('email', u.email);

      // Get a location id
      const { data: locations } = await supabaseAdmin.from('locations').select('id').limit(1);
      const locationId = locations?.[0]?.id ?? null;

      // Create member record
      const { error: memberErr } = await supabaseAdmin.from('members').insert({
        user_id: userId,
        name: u.name,
        email: u.email,
        phone: u.phone,
        tier: u.tier,
        points: u.points,
        total_points: u.points,
        referral_code: u.referral_code,
        birthday: u.birthday,
        preferred_location_id: locationId,
      });

      // Seed points ledger
      if (!memberErr) {
        const { data: member } = await supabaseAdmin
          .from('members')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();

        if (member) {
          await supabaseAdmin.from('points_ledger').insert({
            member_id: member.id,
            points_change: u.points,
            reason: u.tier === 'Black Card' ? 'Black Card founding member' : 'Welcome bonus + activity',
          });
        }
      }

      results.push({ email: u.email, status: memberErr ? 'member_error' : 'ok', userId });
    }

    return new Response(JSON.stringify({ results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
