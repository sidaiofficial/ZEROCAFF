// Auto-generated exact list of 195 sovereign countries: 193 UN Member States + Holy See (VA) + State of Palestine (PS).
// Regional distribution: Africa (54), Asia (48), Europe (44), North America & Caribbean (23), South America (12), Oceania (14).
// Every country starts in "prospecting" status with website, checkout, shipping, and distributor applications disabled.

export type WorldRegion =
  | 'Africa'
  | 'Asia'
  | 'Europe'
  | 'North America & Caribbean'
  | 'South America'
  | 'Oceania';

export type CountryMarketStatus =
  | 'prospecting'
  | 'research'
  | 'compliance_pending'
  | 'launch_ready'
  | 'active'
  | 'paused';

export type CountryDistributor = {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  role: 'importer' | 'distributor' | 'retailer';
  status: 'active' | 'pending' | 'paused';
  notes: string;
};

export type CountryLead = {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  leadType: 'b2b_buyer' | 'vendor' | 'distributor_app';
  estimatedMonthlyUnits: number;
  status: 'new' | 'contacted' | 'qualified' | 'negotiating' | 'converted' | 'lost';
  notes: string;
};

export type CountryComplianceDoc = {
  id: string;
  title: string;
  docType: string;
  authority: string;
  status: 'pending' | 'submitted' | 'approved' | 'expired';
  expiresOn: string;
  notes: string;
};

export type WorldCountryRecord = {
  code: string;
  iso3: string;
  name: string;
  region: WorldRegion;
  flagUrl: string;
  currencyCode: string;
  currencyName: string;
  currencySymbol: string;
  exchangeRateOverride: number | null;
  defaultLanguage: string;
  availableLanguages: string[];
  marketStatus: CountryMarketStatus;
  websiteEnabled: boolean;
  checkoutEnabled: boolean;
  shippingEnabled: boolean;
  distributorAppsEnabled: boolean;
  localPricePouch250gInr: number;
  localPriceJar100gInr: number;
  taxName: string;
  taxRatePct: number;
  customsDutyPct: number;
  hsCodeDefault: string;
  importDutyNote: string;
  shippingBaseInr: number;
  deliveryEtaDays: string;
  shippingCarriers: string[];
  marketingStatus: 'not_started' | 'planning' | 'active' | 'paused';
  regulatoryNotes: string;
  ordersCount: number;
  revenueInr: number;
  distributors: CountryDistributor[];
  leads: CountryLead[];
  complianceDocs: CountryComplianceDoc[];
};

export const WORLD_REGIONS: Array<{ name: WorldRegion; count: number }> = [
  { name: 'Africa', count: 54 },
  { name: 'Asia', count: 48 },
  { name: 'Europe', count: 44 },
  { name: 'North America & Caribbean', count: 23 },
  { name: 'South America', count: 12 },
  { name: 'Oceania', count: 14 },
];

type CompactCountryTuple = readonly [string, string, string, WorldRegion, string, string, string, string, string];

const COMPACT_195: CompactCountryTuple[] = [
  ["DZ","DZA","Algeria","Africa","DZD","Algerian Dinar","د.ج","ar","VAT"],
  ["AO","AGO","Angola","Africa","AOA","Angolan Kwanza","Kz","pt","VAT"],
  ["BJ","BEN","Benin","Africa","XOF","West African CFA Franc","CFA","fr","VAT"],
  ["BW","BWA","Botswana","Africa","BWP","Botswana Pula","P","en","VAT"],
  ["BF","BFA","Burkina Faso","Africa","XOF","West African CFA Franc","CFA","fr","VAT"],
  ["BI","BDI","Burundi","Africa","BIF","Burundian Franc","FBu","fr","VAT"],
  ["CV","CPV","Cabo Verde","Africa","CVE","Cape Verdean Escudo","$","pt","VAT"],
  ["CM","CMR","Cameroon","Africa","XAF","Central African CFA Franc","FCFA","fr","VAT"],
  ["CF","CAF","Central African Republic","Africa","XAF","Central African CFA Franc","FCFA","fr","VAT"],
  ["TD","TCD","Chad","Africa","XAF","Central African CFA Franc","FCFA","fr","VAT"],
  ["KM","COM","Comoros","Africa","KMF","Comorian Franc","CF","fr","GST"],
  ["CG","COG","Congo","Africa","XAF","Central African CFA Franc","FCFA","fr","VAT"],
  ["CD","COD","Democratic Republic of the Congo","Africa","CDF","Congolese Franc","FC","fr","VAT"],
  ["CI","CIV","Côte d'Ivoire","Africa","XOF","West African CFA Franc","CFA","fr","VAT"],
  ["DJ","DJI","Djibouti","Africa","DJF","Djiboutian Franc","Fdj","fr","VAT"],
  ["EG","EGY","Egypt","Africa","EGP","Egyptian Pound","£","ar","VAT"],
  ["GQ","GNQ","Equatorial Guinea","Africa","XAF","Central African CFA Franc","FCFA","es","VAT"],
  ["ER","ERI","Eritrea","Africa","ERN","Eritrean Nakfa","Nfk","en","Sales Tax"],
  ["SZ","SWZ","Eswatini","Africa","SZL","Swazi Lilangeni","L","en","VAT"],
  ["ET","ETH","Ethiopia","Africa","ETB","Ethiopian Birr","Br","en","VAT"],
  ["GA","GAB","Gabon","Africa","XAF","Central African CFA Franc","FCFA","fr","VAT"],
  ["GM","GMB","Gambia","Africa","GMD","Gambian Dalasi","D","en","VAT"],
  ["GH","GHA","Ghana","Africa","GHS","Ghanaian Cedi","₵","en","VAT"],
  ["GN","GIN","Guinea","Africa","GNF","Guinean Franc","FG","fr","VAT"],
  ["GW","GNB","Guinea-Bissau","Africa","XOF","West African CFA Franc","CFA","pt","VAT"],
  ["KE","KEN","Kenya","Africa","KES","Kenyan Shilling","KSh","en","VAT"],
  ["LS","LSO","Lesotho","Africa","LSL","Lesotho Loti","L","en","VAT"],
  ["LR","LBR","Liberia","Africa","LRD","Liberian Dollar","$","en","GST"],
  ["LY","LBY","Libya","Africa","LYD","Libyan Dinar","ل.د","ar","Import Duty"],
  ["MG","MDG","Madagascar","Africa","MGA","Malagasy Ariary","Ar","fr","VAT"],
  ["MW","MWI","Malawi","Africa","MWK","Malawian Kwacha","MK","en","VAT"],
  ["ML","MLI","Mali","Africa","XOF","West African CFA Franc","CFA","fr","VAT"],
  ["MR","MRT","Mauritania","Africa","MRU","Mauritanian Ouguiya","UM","ar","VAT"],
  ["MU","MUS","Mauritius","Africa","MUR","Mauritian Rupee","₨","en","VAT"],
  ["MA","MAR","Morocco","Africa","MAD","Moroccan Dirham","د.م.","ar","VAT"],
  ["MZ","MOZ","Mozambique","Africa","MZN","Mozambican Metical","MT","pt","VAT"],
  ["NA","NAM","Namibia","Africa","NAD","Namibian Dollar","$","en","VAT"],
  ["NE","NER","Niger","Africa","XOF","West African CFA Franc","CFA","fr","VAT"],
  ["NG","NGA","Nigeria","Africa","NGN","Nigerian Naira","₦","en","VAT"],
  ["RW","RWA","Rwanda","Africa","RWF","Rwandan Franc","RF","en","VAT"],
  ["ST","STP","São Tomé and Príncipe","Africa","STN","São Tomé Dobra","Db","pt","VAT"],
  ["SN","SEN","Senegal","Africa","XOF","West African CFA Franc","CFA","fr","VAT"],
  ["SC","SYC","Seychelles","Africa","SCR","Seychellois Rupee","₨","en","VAT"],
  ["SL","SLE","Sierra Leone","Africa","SLE","Sierra Leonean Leone","Le","en","GST"],
  ["SO","SOM","Somalia","Africa","SOS","Somali Shilling","Sh","ar","Sales Tax"],
  ["ZA","ZAF","South Africa","Africa","ZAR","South African Rand","R","en","VAT"],
  ["SS","SSD","South Sudan","Africa","SSP","South Sudanese Pound","£","en","Sales Tax"],
  ["SD","SDN","Sudan","Africa","SDG","Sudanese Pound","£","ar","VAT"],
  ["TZ","TZA","Tanzania","Africa","TZS","Tanzanian Shilling","TSh","en","VAT"],
  ["TG","TGO","Togo","Africa","XOF","West African CFA Franc","CFA","fr","VAT"],
  ["TN","TUN","Tunisia","Africa","TND","Tunisian Dinar","د.ت","ar","VAT"],
  ["UG","UGA","Uganda","Africa","UGX","Ugandan Shilling","USh","en","VAT"],
  ["ZM","ZMB","Zambia","Africa","ZMW","Zambian Kwacha","ZK","en","VAT"],
  ["ZW","ZWE","Zimbabwe","Africa","ZWL","Zimbabwean Dollar","$","en","VAT"],
  ["AF","AFG","Afghanistan","Asia","AFN","Afghan Afghani","؋","en","Import Duty"],
  ["AM","ARM","Armenia","Asia","AMD","Armenian Dram","֏","ru","VAT"],
  ["AZ","AZE","Azerbaijan","Asia","AZN","Azerbaijani Manat","₼","tr","VAT"],
  ["BH","BHR","Bahrain","Asia","BHD","Bahraini Dinar",".د.ب","ar","VAT"],
  ["BD","BGD","Bangladesh","Asia","BDT","Bangladeshi Taka","৳","en","VAT"],
  ["BT","BTN","Bhutan","Asia","BTN","Bhutanese Ngultrum","Nu.","en","GST"],
  ["BN","BRN","Brunei","Asia","BND","Brunei Dollar","B$","en","Import Duty"],
  ["KH","KHM","Cambodia","Asia","KHR","Cambodian Riel","៛","en","VAT"],
  ["CN","CHN","China","Asia","CNY","Chinese Yuan","¥","zh","VAT"],
  ["CY","CYP","Cyprus","Asia","EUR","Euro","€","en","VAT"],
  ["GE","GEO","Georgia","Asia","GEL","Georgian Lari","₾","en","VAT"],
  ["IN","IND","India","Asia","INR","Indian Rupee","₹","en","GST"],
  ["ID","IDN","Indonesia","Asia","IDR","Indonesian Rupiah","Rp","en","VAT"],
  ["IR","IRN","Iran","Asia","IRR","Iranian Rial","﷼","en","VAT"],
  ["IQ","IRQ","Iraq","Asia","IQD","Iraqi Dinar","ع.د","ar","Import Duty"],
  ["IL","ISR","Israel","Asia","ILS","Israeli New Shekel","₪","he","VAT"],
  ["JP","JPN","Japan","Asia","JPY","Japanese Yen","¥","ja","Consumption Tax"],
  ["JO","JOR","Jordan","Asia","JOD","Jordanian Dinar","د.ا","ar","Sales Tax"],
  ["KZ","KAZ","Kazakhstan","Asia","KZT","Kazakhstani Tenge","₸","ru","VAT"],
  ["KW","KWT","Kuwait","Asia","KWD","Kuwaiti Dinar","د.ك","ar","Import Duty"],
  ["KG","KGZ","Kyrgyzstan","Asia","KGS","Kyrgyzstani Som","с","ru","VAT"],
  ["LA","LAO","Laos","Asia","LAK","Lao Kip","₭","en","VAT"],
  ["LB","LBN","Lebanon","Asia","LBP","Lebanese Pound","ل.ل","ar","VAT"],
  ["MY","MYS","Malaysia","Asia","MYR","Malaysian Ringgit","RM","en","SST"],
  ["MV","MDV","Maldives","Asia","MVR","Maldivian Rufiyaa","Rf","en","GST"],
  ["MN","MNG","Mongolia","Asia","MNT","Mongolian Tögrög","₮","en","VAT"],
  ["MM","MMR","Myanmar","Asia","MMK","Myanmar Kyat","K","en","Commercial Tax"],
  ["NP","NPL","Nepal","Asia","NPR","Nepalese Rupee","₨","hi","VAT"],
  ["KP","PRK","North Korea","Asia","KPW","North Korean Won","₩","ko","Restricted"],
  ["OM","OMN","Oman","Asia","OMR","Omani Rial","ر.ع.","ar","VAT"],
  ["PK","PAK","Pakistan","Asia","PKR","Pakistani Rupee","₨","en","Sales Tax"],
  ["PS","PSE","State of Palestine","Asia","ILS","Israeli New Shekel","₪","ar","VAT"],
  ["PH","PHL","Philippines","Asia","PHP","Philippine Peso","₱","en","VAT"],
  ["QA","QAT","Qatar","Asia","QAR","Qatari Riyal","ر.ق","ar","Import Duty"],
  ["SA","SAU","Saudi Arabia","Asia","SAR","Saudi Riyal","SAR","ar","VAT"],
  ["SG","SGP","Singapore","Asia","SGD","Singapore Dollar","S$","en","GST"],
  ["KR","KOR","South Korea","Asia","KRW","South Korean Won","₩","ko","VAT"],
  ["LK","LKA","Sri Lanka","Asia","LKR","Sri Lankan Rupee","Rs","en","VAT"],
  ["SY","SYR","Syria","Asia","SYP","Syrian Pound","£","ar","Restricted"],
  ["TJ","TJK","Tajikistan","Asia","TJS","Tajikistani Somoni","SM","ru","VAT"],
  ["TH","THA","Thailand","Asia","THB","Thai Baht","฿","en","VAT"],
  ["TL","TLS","Timor-Leste","Asia","USD","US Dollar","$","pt","Sales Tax"],
  ["TR","TUR","Türkiye","Asia","TRY","Turkish Lira","₺","tr","VAT"],
  ["TM","TKM","Turkmenistan","Asia","TMT","Turkmenistani Manat","m","ru","VAT"],
  ["AE","ARE","United Arab Emirates","Asia","AED","UAE Dirham","AED","ar","VAT"],
  ["UZ","UZB","Uzbekistan","Asia","UZS","Uzbekistani Som","so'm","ru","VAT"],
  ["VN","VNM","Vietnam","Asia","VND","Vietnamese Dong","₫","en","VAT"],
  ["YE","YEM","Yemen","Asia","YER","Yemeni Rial","﷼","ar","Sales Tax"],
  ["AL","ALB","Albania","Europe","ALL","Albanian Lek","L","en","VAT"],
  ["AD","AND","Andorra","Europe","EUR","Euro","€","es","IGI"],
  ["AT","AUT","Austria","Europe","EUR","Euro","€","de","VAT"],
  ["BY","BLR","Belarus","Europe","BYN","Belarusian Ruble","Br","ru","VAT"],
  ["BE","BEL","Belgium","Europe","EUR","Euro","€","nl","VAT"],
  ["BA","BIH","Bosnia and Herzegovina","Europe","BAM","Convertible Mark","KM","en","VAT"],
  ["BG","BGR","Bulgaria","Europe","BGN","Bulgarian Lev","лв","en","VAT"],
  ["HR","HRV","Croatia","Europe","EUR","Euro","€","en","VAT"],
  ["CZ","CZE","Czechia","Europe","CZK","Czech Koruna","Kč","en","VAT"],
  ["DK","DNK","Denmark","Europe","DKK","Danish Krone","kr","en","VAT"],
  ["EE","EST","Estonia","Europe","EUR","Euro","€","en","VAT"],
  ["FI","FIN","Finland","Europe","EUR","Euro","€","en","VAT"],
  ["FR","FRA","France","Europe","EUR","Euro","€","fr","VAT"],
  ["DE","DEU","Germany","Europe","EUR","Euro","€","de","VAT"],
  ["GR","GRC","Greece","Europe","EUR","Euro","€","en","VAT"],
  ["VA","VAT","Holy See","Europe","EUR","Euro","€","it","VAT"],
  ["HU","HUN","Hungary","Europe","HUF","Hungarian Forint","Ft","en","VAT"],
  ["IS","ISL","Iceland","Europe","ISK","Icelandic Króna","kr","en","VAT"],
  ["IE","IRL","Ireland","Europe","EUR","Euro","€","en","VAT"],
  ["IT","ITA","Italy","Europe","EUR","Euro","€","it","VAT"],
  ["LV","LVA","Latvia","Europe","EUR","Euro","€","en","VAT"],
  ["LI","LIE","Liechtenstein","Europe","CHF","Swiss Franc","CHF","de","VAT"],
  ["LT","LTU","Lithuania","Europe","EUR","Euro","€","en","VAT"],
  ["LU","LUX","Luxembourg","Europe","EUR","Euro","€","fr","VAT"],
  ["MT","MLT","Malta","Europe","EUR","Euro","€","en","VAT"],
  ["MD","MDA","Moldova","Europe","MDL","Moldovan Leu","L","en","VAT"],
  ["MC","MCO","Monaco","Europe","EUR","Euro","€","fr","VAT"],
  ["ME","MNE","Montenegro","Europe","EUR","Euro","€","en","VAT"],
  ["NL","NLD","Netherlands","Europe","EUR","Euro","€","nl","VAT"],
  ["MK","MKD","North Macedonia","Europe","MKD","Macedonian Denar","ден","en","VAT"],
  ["NO","NOR","Norway","Europe","NOK","Norwegian Krone","kr","en","VAT"],
  ["PL","POL","Poland","Europe","PLN","Polish Złoty","zł","en","VAT"],
  ["PT","PRT","Portugal","Europe","EUR","Euro","€","pt","VAT"],
  ["RO","ROU","Romania","Europe","RON","Romanian Leu","lei","en","VAT"],
  ["RU","RUS","Russia","Europe","RUB","Russian Ruble","₽","ru","VAT"],
  ["SM","SMR","San Marino","Europe","EUR","Euro","€","it","Import Tax"],
  ["RS","SRB","Serbia","Europe","RSD","Serbian Dinar","дин.","en","VAT"],
  ["SK","SVK","Slovakia","Europe","EUR","Euro","€","en","VAT"],
  ["SI","SVN","Slovenia","Europe","EUR","Euro","€","en","VAT"],
  ["ES","ESP","Spain","Europe","EUR","Euro","€","es","VAT"],
  ["SE","SWE","Sweden","Europe","SEK","Swedish Krona","kr","en","VAT"],
  ["CH","CHE","Switzerland","Europe","CHF","Swiss Franc","CHF","de","VAT"],
  ["UA","UKR","Ukraine","Europe","UAH","Ukrainian Hryvnia","₴","en","VAT"],
  ["GB","GBR","United Kingdom","Europe","GBP","British Pound","£","en","VAT"],
  ["AG","ATG","Antigua and Barbuda","North America & Caribbean","XCD","East Caribbean Dollar","EC$","en","ABST"],
  ["BS","BHS","Bahamas","North America & Caribbean","BSD","Bahamian Dollar","B$","en","VAT"],
  ["BB","BRB","Barbados","North America & Caribbean","BBD","Barbadian Dollar","Bds$","en","VAT"],
  ["BZ","BLZ","Belize","North America & Caribbean","BZD","Belize Dollar","BZ$","en","GST"],
  ["CA","CAN","Canada","North America & Caribbean","CAD","Canadian Dollar","CA$","en","GST/HST"],
  ["CR","CRI","Costa Rica","North America & Caribbean","CRC","Costa Rican Colón","₡","es","VAT"],
  ["CU","CUB","Cuba","North America & Caribbean","CUP","Cuban Peso","$","es","Restricted"],
  ["DM","DMA","Dominica","North America & Caribbean","XCD","East Caribbean Dollar","EC$","en","VAT"],
  ["DO","DOM","Dominican Republic","North America & Caribbean","DOP","Dominican Peso","RD$","es","ITBIS"],
  ["SV","SLV","El Salvador","North America & Caribbean","USD","US Dollar","$","es","VAT"],
  ["GD","GRD","Grenada","North America & Caribbean","XCD","East Caribbean Dollar","EC$","en","VAT"],
  ["GT","GTM","Guatemala","North America & Caribbean","GTQ","Guatemalan Quetzal","Q","es","VAT"],
  ["HT","HTI","Haiti","North America & Caribbean","HTG","Haitian Gourde","G","fr","TCA"],
  ["HN","HND","Honduras","North America & Caribbean","HNL","Honduran Lempira","L","es","ISV"],
  ["JM","JAM","Jamaica","North America & Caribbean","JMD","Jamaican Dollar","J$","en","GCT"],
  ["MX","MEX","Mexico","North America & Caribbean","MXN","Mexican Peso","MX$","es","IVA"],
  ["NI","NIC","Nicaragua","North America & Caribbean","NIO","Nicaraguan Córdoba","C$","es","IVA"],
  ["PA","PAN","Panama","North America & Caribbean","PAB","Panamanian Balboa","B/.","es","ITBMS"],
  ["KN","KNA","Saint Kitts and Nevis","North America & Caribbean","XCD","East Caribbean Dollar","EC$","en","VAT"],
  ["LC","LCA","Saint Lucia","North America & Caribbean","XCD","East Caribbean Dollar","EC$","en","VAT"],
  ["VC","VCT","Saint Vincent and the Grenadines","North America & Caribbean","XCD","East Caribbean Dollar","EC$","en","VAT"],
  ["TT","TTO","Trinidad and Tobago","North America & Caribbean","TTD","Trinidad & Tobago Dollar","TT$","en","VAT"],
  ["US","USA","United States","North America & Caribbean","USD","US Dollar","$","en","Sales Tax"],
  ["AR","ARG","Argentina","South America","ARS","Argentine Peso","AR$","es","IVA"],
  ["BO","BOL","Bolivia","South America","BOB","Bolivian Boliviano","Bs.","es","IVA"],
  ["BR","BRA","Brazil","South America","BRL","Brazilian Real","R$","pt","ICMS"],
  ["CL","CHL","Chile","South America","CLP","Chilean Peso","CL$","es","IVA"],
  ["CO","COL","Colombia","South America","COP","Colombian Peso","CO$","es","IVA"],
  ["EC","ECU","Ecuador","South America","USD","US Dollar","$","es","IVA"],
  ["GY","GUY","Guyana","South America","GYD","Guyanese Dollar","G$","en","VAT"],
  ["PY","PRY","Paraguay","South America","PYG","Paraguayan Guaraní","₲","es","IVA"],
  ["PE","PER","Peru","South America","PEN","Peruvian Sol","S/","es","IGV"],
  ["SR","SUR","Suriname","South America","SRD","Surinamese Dollar","SR$","nl","VAT"],
  ["UY","URY","Uruguay","South America","UYU","Uruguayan Peso","$U","es","IVA"],
  ["VE","VEN","Venezuela","South America","VES","Venezuelan Bolívar","Bs.S","es","IVA"],
  ["AU","AUS","Australia","Oceania","AUD","Australian Dollar","A$","en","GST"],
  ["FJ","FJI","Fiji","Oceania","FJD","Fijian Dollar","FJ$","en","VAT"],
  ["KI","KIR","Kiribati","Oceania","AUD","Australian Dollar","A$","en","VAT"],
  ["MH","MHL","Marshall Islands","Oceania","USD","US Dollar","$","en","Import Tax"],
  ["FM","FSM","Micronesia","Oceania","USD","US Dollar","$","en","Import Tax"],
  ["NR","NRU","Nauru","Oceania","AUD","Australian Dollar","A$","en","Import Duty"],
  ["NZ","NZL","New Zealand","Oceania","NZD","New Zealand Dollar","NZ$","en","GST"],
  ["PW","PLW","Palau","Oceania","USD","US Dollar","$","en","PGST"],
  ["PG","PNG","Papua New Guinea","Oceania","PGK","Papua New Guinean Kina","K","en","GST"],
  ["WS","WSM","Samoa","Oceania","WST","Samoan Tālā","WS$","en","VAGST"],
  ["SB","SLB","Solomon Islands","Oceania","SBD","Solomon Islands Dollar","SI$","en","GST"],
  ["TO","TON","Tonga","Oceania","TOP","Tongan Paʻanga","T$","en","CT"],
  ["TV","TUV","Tuvalu","Oceania","AUD","Australian Dollar","A$","en","CT"],
  ["VU","VUT","Vanuatu","Oceania","VUV","Vanuatu Vatu","VT","en","VAT"],
];

export const WORLD_195_COUNTRIES: WorldCountryRecord[] = COMPACT_195.map(([code, iso3, name, region, currencyCode, currencyName, currencySymbol, defaultLanguage, taxName]) => ({
  code,
  iso3,
  name,
  region,
  flagUrl: `/flags/${code.toLowerCase()}.svg`,
  currencyCode,
  currencyName,
  currencySymbol,
  exchangeRateOverride: null,
  defaultLanguage,
  availableLanguages: defaultLanguage === 'en' ? ['en'] : [defaultLanguage, 'en'],
  marketStatus: 'prospecting',
  websiteEnabled: false,
  checkoutEnabled: false,
  shippingEnabled: false,
  distributorAppsEnabled: false,
  localPricePouch250gInr: 1999,
  localPriceJar100gInr: 799,
  taxName,
  taxRatePct: 0,
  customsDutyPct: 0,
  hsCodeDefault: '21013000',
  importDutyNote: 'Approval required before enabling export checkout (DAP default).',
  shippingBaseInr: 1899,
  deliveryEtaDays: '7–14 business days',
  shippingCarriers: ['DHL Express', 'FedEx International'],
  marketingStatus: 'not_started',
  regulatoryNotes: 'Confirm food import permits, ingredient labelling, and caffeine-free claim documentation before activation.',
  ordersCount: 0,
  revenueInr: 0,
  distributors: [],
  leads: [],
  complianceDocs: [],
}));

export function getWorldCountry(code: string): WorldCountryRecord | undefined {
  const upper = code.trim().toUpperCase();
  return WORLD_195_COUNTRIES.find((c) => c.code === upper);
}
