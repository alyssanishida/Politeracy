import type { Source } from '../types.ts'

/** Board list from February 2023 and CBS Chicago's list from October 2026. Only sites on both lists are here. */
const S = (url: string, title: string, publisher: string, kind: Source['kind']): Source => ({ url: `https://${url}`, title, publisher, kind, checked_on: '2026-12-30' })
export const SITE_SOURCES = [
  S('app.chicagoelections.gov/documents/general/Early%20Voting%20is%20Now%20Open%20in%20All%2050%20Wards%20in%20Chicago%20for%20the%20February%2028%20Municipal%20Election.pdf', 'Early voting sites in all 50 wards, 2023 city election', 'Chicago Board of Election Commissioners', 'Election office'),
  S('www.cbsnews.com/chicago/news/early-voting-illinois-2026-chicago-cook-county-more/', 'Early voting sites, 2026', 'CBS News Chicago', 'News report'),
]
export interface Site { ward: number | null; name: string; address: string; point: [number, number] }

/** Chicago's street numbers are a grid, 800 to a mile from State and Madison, except the first three miles south. */
const milesSouth = (n: number) => (n <= 1200 ? n / 1200 : n <= 2200 ? 1 + (n - 1200) / 1000 : n <= 3100 ? 2 + (n - 2200) / 900 : 3 + (n - 3100) / 800)
/** East and north are positive. */
const onGrid = (east: number, north: number): [number, number] => [41.882 + (north >= 0 ? north / 800 : -milesSouth(-north)) * 0.01449, -87.6278 + (east / 800) * 0.01942]

/** ward | name | address | street number east of State | street number north of Madison. The two downtown sites have no ward. */
export const SITES: Site[] = `
|Voting Supersite|137 S. State St.|0|-137
|Board of Elections office|69 W. Washington St., 6th Floor|-69|100
1|Goldblatt’s Building|1615 W. Chicago Ave.|-1615|800
2|Near North Library|310 W. Division St.|-310|1200
3|Dawson Technical Institute|3901 S. State St.|0|-3901
4|Dr. Martin Luther King Center|4314 S. Cottage Grove Ave.|800|-4314
5|Southside YMCA|6330 S. Stony Island Ave.|1600|-6330
6|Whitney Young Library|415 E. 79th St.|415|-7900
7|Trumbull Park|2400 E. 105th St.|2400|-10500
8|Olive-Harvey College|10001 S. Woodlawn Ave.|1200|-10001
9|Palmer Park|201 E. 111th St.|201|-11100
10|Vodak-East Side Library|3700 block of E. 106th St.|3705|-10600
11|McGuane Park|2901 S. Poplar Ave.|-1100|-2901
12|McKinley Park Library|1915 W. 35th St.|-1915|-3500
13|Clearing Library|6423 W. 63rd Pl.|-6423|-6330
14|Archer Heights Library|5055 S. Archer Ave.|-4000|-5055
16|Lindblom Park|6054 S. Damen Ave.|-2000|-6054
17|Thurgood Marshall Library|7506 S. Racine Ave.|-1200|-7506
18|Wrightwood-Ashburn Library|8530 S. Kedzie Ave.|-3200|-8530
19|Mount Greenwood Park|3721 W. 111th St.|-3721|-11100
20|Bessie Coleman Library|731 E. 63rd St.|731|-6300
21|West Pullman Library|830 W. 119th St.|-830|-11900
22|Toman Library|2708 S. Pulaski Rd.|-4000|-2708
23|St. Faustina Kowalska Parish|5157 S. McVicker Ave.|-6032|-5157
24|St. Agatha Parish|3151 W. Douglas Blvd.|-3151|-1400
25|Lozano Library|1805 S. Loomis St.|-1400|-1805
26|Humboldt Park Library|1605 N. Troy St.|-3132|1605
27|Union Park|1501 W. Randolph St.|-1501|150
28|Malcolm X College West Campus|4624 W. Madison St.|-4624|0
29|Amundsen Park|6200 W. Bloomingdale Ave.|-6200|1800
30|Kilbourn Park|3501 N. Kilbourn Ave.|-4500|3501
31|Portage-Cragin Library|5108 W. Belmont Ave.|-5108|3200
32|Bucktown-Wicker Park Library|1701 N. Milwaukee Ave.|-1960|1701
33|American Indian Center|3401 W. Ainslie St.|-3401|4900
34|UIC Student Center East|750 S. Halsted St.|-800|-750
35|NEIU El Centro|3390 N. Avondale Ave.|-3350|3390
36|West Belmont Library|3104 N. Narragansett Ave.|-6400|3104
37|West Chicago Library|4856 W. Chicago Ave.|-4856|800
38|Hiawatha Park|8029 W. Forest Preserve Ave.|-8029|3500
39|North Park Village|5801 N. Pulaski Rd.|-4000|5801
40|Budlong Woods Library|5630 N. Lincoln Ave.|-2550|5630
41|Roden Library|6000 block of N. Northwest Hwy.|-7000|6060
43|Lincoln Park Library|1150 W. Fullerton Ave.|-1150|2400
44|Merlo Library|644 W. Belmont Ave.|-644|3200
45|Kolping Society|5826 N. Elston Ave.|-5650|5826
46|Truman College|1145 W. Wilson Ave.|-1145|4600
47|Welles Park|2333 W. Sunnyside Ave.|-2333|4500
48|Broadway Armory|5917 N. Broadway|-1200|5917
49|Willye B. White Park|1610 W. Howard St.|-1610|7600
50|Northtown Library|6800 N. Western Ave.|-2400|6800`.trim().split('\n').map((l) => { const [ward, name, address, e, n] = l.split('|'); return { ward: ward ? Number(ward) : null, name, address, point: onGrid(Number(e), Number(n)) } })
/** Wards where the two lists name different places. */
export const UNSURE_WARDS = [15, 42]
