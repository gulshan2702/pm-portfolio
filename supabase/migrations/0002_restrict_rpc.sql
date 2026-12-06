-- There is no sign-in on this site, so only the anonymous role needs the scenario lookup.
revoke execute on function public.get_rice_scenario(uuid) from authenticated;
