-- 007. App identifiers, not government codes. https://bangladesh.gov.bd/views/district-list/
insert into private.districts(code,name_bn,name_en) values
 ('DHAKA','ঢাকা','Dhaka'),
 ('FARIDPUR','ফরিদপুর','Faridpur'),
 ('GAZIPUR','গাজীপুর','Gazipur'),
 ('GOPALGANJ','গোপালগঞ্জ','Gopalganj'),
 ('KISHOREGANJ','কিশোরগঞ্জ','Kishoreganj'),
 ('MADARIPUR','মাদারীপুর','Madaripur'),
 ('MANIKGANJ','মানিকগঞ্জ','Manikganj'),
 ('MUNSHIGANJ','মুন্সীগঞ্জ','Munshiganj'),
 ('NARAYANGANJ','নারায়ণগঞ্জ','Narayanganj'),
 ('NARSINGDI','নরসিংদী','Narsingdi'),
 ('RAJBARI','রাজবাড়ী','Rajbari'),
 ('SHARIATPUR','শরীয়তপুর','Shariatpur'),
 ('TANGAIL','টাঙ্গাইল','Tangail'),
 ('BANDARBAN','বান্দরবান','Bandarban'),
 ('BRAHMANBARIA','ব্রাহ্মণবাড়িয়া','Brahmanbaria'),
 ('CHANDPUR','চাঁদপুর','Chandpur'),
 ('CHATTOGRAM','চট্টগ্রাম','Chattogram'),
 ('CUMILLA','কুমিল্লা','Cumilla'),
 ('COXS_BAZAR','কক্সবাজার','Cox''s Bazar'),
 ('FENI','ফেনী','Feni'),
 ('KHAGRACHHARI','খাগড়াছড়ি','Khagrachhari'),
 ('LAKSHMIPUR','লক্ষ্মীপুর','Lakshmipur'),
 ('NOAKHALI','নোয়াখালী','Noakhali'),
 ('RANGAMATI','রাঙ্গামাটি','Rangamati'),
 ('BAGERHAT','বাগেরহাট','Bagerhat'),
 ('CHUADANGA','চুয়াডাঙ্গা','Chuadanga'),
 ('JASHORE','যশোর','Jashore'),
 ('JHENAIDAH','ঝিনাইদহ','Jhenaidah'),
 ('KHULNA','খুলনা','Khulna'),
 ('KUSHTIA','কুষ্টিয়া','Kushtia'),
 ('MAGURA','মাগুরা','Magura'),
 ('MEHERPUR','মেহেরপুর','Meherpur'),
 ('NARAIL','নড়াইল','Narail'),
 ('SATKHIRA','সাতক্ষীরা','Satkhira'),
 ('BOGURA','বগুড়া','Bogura'),
 ('CHAPAINAWABGANJ','চাঁপাইনবাবগঞ্জ','Chapainawabganj'),
 ('JOYPURHAT','জয়পুরহাট','Joypurhat'),
 ('NAOGAON','নওগাঁ','Naogaon'),
 ('NATORE','নাটোর','Natore'),
 ('PABNA','পাবনা','Pabna'),
 ('RAJSHAHI','রাজশাহী','Rajshahi'),
 ('SIRAJGANJ','সিরাজগঞ্জ','Sirajganj'),
 ('DINAJPUR','দিনাজপুর','Dinajpur'),
 ('GAIBANDHA','গাইবান্ধা','Gaibandha'),
 ('KURIGRAM','কুড়িগ্রাম','Kurigram'),
 ('LALMONIRHAT','লালমনিরহাট','Lalmonirhat'),
 ('NILPHAMARI','নীলফামারী','Nilphamari'),
 ('PANCHAGARH','পঞ্চগড়','Panchagarh'),
 ('RANGPUR','রংপুর','Rangpur'),
 ('THAKURGAON','ঠাকুরগাঁও','Thakurgaon'),
 ('BARGUNA','বরগুনা','Barguna'),
 ('BARISHAL','বরিশাল','Barishal'),
 ('BHOLA','ভোলা','Bhola'),
 ('JHALAKATHI','ঝালকাঠি','Jhalakathi'),
 ('PATUAKHALI','পটুয়াখালী','Patuakhali'),
 ('PIROJPUR','পিরোজপুর','Pirojpur'),
 ('HABIGANJ','হবিগঞ্জ','Habiganj'),
 ('MOULVIBAZAR','মৌলভীবাজার','Moulvibazar'),
 ('SUNAMGANJ','সুনামগঞ্জ','Sunamganj'),
 ('SYLHET','সিলেট','Sylhet'),
 ('JAMALPUR','জামালপুর','Jamalpur'),
 ('MYMENSINGH','ময়মনসিংহ','Mymensingh'),
 ('NETROKONA','নেত্রকোণা','Netrokona'),
 ('SHERPUR','শেরপুর','Sherpur');

create function public.get_districts() returns table(code text,name_bn text,name_en text)
language sql stable security definer set search_path='' as $$
 select d.code,d.name_bn,d.name_en from private.districts d order by d.name_en
$$;

-- Distinguish the demo source check from future human approval for assistant use.
alter table private.policy_versions add column human_reviewed_at timestamptz;
alter table private.policy_sections add column human_reviewed_at timestamptz;
-- Schedule 1, p.7. Compare actual values, including unresolved primary exception.
do $$
declare v uuid; mapping jsonb;
begin
 select id into strict v from private.policy_versions where applicability='BD' and issue_date='2025-12-10'
 and source_url='https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf';
 select jsonb_object_agg(candidate_level,maximum) into mapping from private.ceilings where policy_version_id=v;
 if mapping is distinct from '{"PRIMARY":null,"CLASS_6":"CLASS_5","CLASS_7":"CLASS_6","CLASS_8":"CLASS_7",
 "CLASS_9":"CLASS_8","SSC":"CLASS_8","HSC":"CLASS_10","HONOURS_1ST_YEAR":"HSC",
 "HONOURS_2ND_YEAR":"HONOURS_1ST_YEAR","HONOURS_3RD_YEAR":"HONOURS_2ND_YEAR",
 "HONOURS_4TH_YEAR":"HONOURS_3RD_YEAR","MASTERS_AND_ABOVE":"BACHELORS_HONOURS"}'::jsonb
 then raise exception 'Policy mapping differs from reviewed schedule'; end if;

 -- Scope: demo numeric filtering from Schedule 1 only. No official eligibility decision.
 insert into private.policy_sections(policy_version_id,section_ref,locale,reviewed_text,keywords) values
 (v,'Schedule 1, p. 7','en','The table gives upper education limits. SSC candidates may use up to Class 8 and HSC candidates up to Class 10. Refer primary cases to the authority.',array['SSC','HSC']),
 (v,'Schedule 1, p. 7','bn','শ্রুতিলেখকের শিক্ষাগত যোগ্যতার সর্বোচ্চ সীমা এসএসসির জন্য অষ্টম শ্রেণি এবং এইচএসসির জন্য দশম শ্রেণি। প্রাথমিক স্তরের জন্য কর্তৃপক্ষের নির্দেশনা নিন।',array['এসএসসি','এইচএসসি']);
 update private.policy_versions set reviewed_at=now(),active=true where id=v;
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.get_districts() from public,anon,authenticated;
grant execute on function public.get_districts() to authenticated;
