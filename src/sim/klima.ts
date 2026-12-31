// Klima der Welt: Sonnenstand, Temperatur, Schnee und Gewitter für jeden Ort und jede Stunde.
// Alles folgt allein aus Ort und Spielzeit. Der Spielstand braucht dafür keine eigenen Daten.
import { CITIES } from './data';
import { START } from './game';
const RAD = Math.PI / 180, TAG = 24, JAHR = 365.2422, klemm = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), glatt = (a: number, b: number, x: number) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const grad180 = (l: number) => ((l + 540) % 360 + 360) % 360 - 180;

// ---------- Sonne ----------
/** Die Uhr des Spiels zeigt mitteleuropäische Zeit, eine Stunde vor Greenwich */
const MEZ = 1;
/** Tag im Jahr, 0 ist der Beginn des 1. Januar. Mit Nachkommastellen */
export function jahrestag(hour: number) { if (hour !== merk[0]) { const d = new Date(START + hour * 3600e3); merk = [hour, (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5]; } return merk[1]; }
let merk = [NaN, 0];
/** Wo die Sonne gerade senkrecht steht: Länge und Breite */
export function sonne(hour: number): { lon: number; lat: number } {
  const n = jahrestag(hour), b = 2 * Math.PI * (n - 81) / 364, zeitgleichung = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), utc = ((hour - MEZ) % 24 + 24) % 24;
  return { lon: grad180((12 - utc - zeitgleichung / 60) * 15), lat: Math.asin(.39795 * Math.cos(.98563 * RAD * (n - 172))) / RAD };
}
/** Höhe der Sonne über dem Horizont in Grad */
export function sonnenhoehe(lon: number, lat: number, hour: number, s = sonne(hour)) { return Math.asin(klemm(Math.sin(lat * RAD) * Math.sin(s.lat * RAD) + Math.cos(lat * RAD) * Math.cos(s.lat * RAD) * Math.cos((lon - s.lon) * RAD), -1, 1)) / RAD; }
/** 0 am Tag, 1 in der Nacht. In der Dämmerung gehen die Lampen an */
export const lampen = (hoehe: number) => 1 - glatt(-6, 1, hoehe);
/** Ortszeit in Stunden, nach Zeitzonen von je 15 Grad */
export const ortszeit = (lon: number, hour: number) => ((hour - MEZ + Math.round(lon / 15)) % 24 + 24) % 24;
export function tageszeit(lon: number, lat: number, hour: number) { const h = sonnenhoehe(lon, lat, hour), vor = grad180(lon - sonne(hour).lon) < 0; return h < -6 ? 'Nacht' : h < 0 ? vor ? 'Morgendämmerung' : 'Abenddämmerung' : h < 12 && vor ? 'Morgen' : h < 12 ? 'Abend' : 'Tag'; }
/** Nahe am Äquator gibt es keine vier Jahreszeiten */
export function jahreszeit(lat: number, hour: number) { if (Math.abs(lat) < 20) return ''; const n = (jahrestag(hour) + (lat < 0 ? JAHR / 2 : 0)) % JAHR; return n < 79 || n >= 355 ? 'Winter' : n < 172 ? 'Frühling' : n < 266 ? 'Sommer' : 'Herbst'; }

// ---------- Klimatafel ----------
/** Gerundete Mittelwerte zum Klima um 1900. Länge Breite Meereshöhe | Januar Juli in °C | Gewittertage Januar bis Dezember | Schneereiche (1 üblich, 0 trocken).
 *  Orte des Spiels stehen mit ihrer Kennung, dazwischen füllen freie Punkte Länder und Meere */
const TAFEL = `fri 400|-1 18|0 0 .5 1 4 6 7 5 2 .3 0 0
stu 300|0 18.5|0 0 .4 1 4 6 6 5 2 .3 0 0
mue 520|-2 17.5|0 .1 .5 1.5 5 7 8 6 2 .3 .1 0
zue 410|-1 18|0 0 .5 1 4 6 7 6 2 .3 0 0
luz 435|-1 18|0 0 .5 1 4 7 8 6 2 .3 0 0
bad 180|0 18.5|0 0 .4 1 4 6 6 5 2 .3 0 0
fra 110|0 19|0 .1 .4 1 4 5 6 5 1.5 .3 .1 0
due 40|1.5 18|.1 .1 .4 1 3.5 5 5 4 1.5 .4 .2 .1
lei 115|-1 18|0 .1 .4 1 4 5 6 5 1.5 .2 0 0
ber 40|-1 18.5|0 .1 .3 1 4 5 6 5 1.5 .2 .1 0
ham 10|0 17|.1 .1 .3 1 3 4 5 4 1.5 .4 .1 .1
wie 180|-1.5 19.5|0 0 .4 1 5 6 7 5 2 .3 .1 0
bud 110|-1.5 21.5|0 0 .4 1.5 5 7 7 5 2 .4 .1 0
mai 120|1 24|0 .1 .7 2 5 7 7 6 4 1.5 .4 .1
rom 30|7 24.5|1 1 1 2 2 3 3 4 4 4 3 2
par 50|2.5 18.5|.1 .1 .4 1 3.5 4 4 4 2 .5 .2 .1
lon 20|4 17.5|.1 .1 .4 1 2.5 3 3.5 3 1.5 .5 .2 .1
ams 0|2.5 17|.2 .2 .4 1 3 4 4 4 2.5 1.5 .7 .4
kop 10|0 17|0 0 .1 .4 1.5 2.5 3.5 3 1 .3 .1 0
sto 30|-3 17|0 0 0 .3 1.5 3 4.5 3 .7 .1 0 0
osl 50|-4.5 17|0 0 0 .2 1.5 3 4.5 3 .6 .1 0 0
mad 650|5 24.5|0 0 .4 1.5 4 4 3 3 3 1 .2 .1
sev 10|11 27|.3 .4 .6 1 1.5 1 .4 .5 1.5 1.5 .7 .5
lis 50|11 22|.5 .6 .7 1 1.5 .7 .3 .3 1.5 2 1 .6
ist 30|5 23|.2 .2 .3 .9 2.5 3.5 2.5 2 2 1 .5 .3
ath 90|9 27.5|1 1 1 1 1.5 1.5 1 1 1.5 3 2.5 2
mos 150|-10.5 18|0 0 0 .9 4.5 7 8 5 1.2 .1 0 0
pet 5|-8.5 17.5|0 0 0 .3 2 4 5.5 4 1 .1 0 0
kai 25|13 28|.3 .2 .3 .4 .4 0 0 0 0 .4 .3 .3
kap 20|21 12|.4 .4 .5 .6 .7 .6 .6 .5 .4 .5 .5 .4
nai 1700|19 16|4 4 7 9 5 1.5 1 1 2 6 7 4
kar 10|18 30|.3 .4 .7 .6 .4 1.5 3 2 .8 .1 .1 .1
bom 10|24 27.5|.1 .1 .2 .4 3 8 4 3 7 5 1 .2
kal 10|19.5 29|.6 1.5 4 6 10 12 12 12 12 5 .5 .2
sin 15|26.5 27.5|7 8 15 20 19 15 14 14 15 17 20 14
sha 5|4 28|.1 .5 1.5 2.5 2 3.5 8 8 3 .4 .2 0
tok 25|4 25.5|.1 .2 .6 1.5 1.5 1.5 3.5 4 2.5 .7 .4 .2
syd 30|22.5 12|4 3 2.5 1.5 1 1 .8 1.5 2 3 4 4
ney 10|-.5 24.5|.2 .3 1 2 4 5 6 5 2.5 1 .5 .2
chi 180|-4.5 23|.3 .4 2 4 5 7 6.5 6 4.5 1.5 .9 .4
los 80|13 22|.4 .5 .6 .4 .2 .1 .3 .3 .5 .4 .3 .3
sfr 20|10 15|.3 .3 .3 .2 .1 .1 .1 .1 .3 .2 .2 .2
mia 2|20 28.5|.8 1 2 3 7 13 16 16 11 4 1 .7
hav 25|22 28|.8 1 1.5 3 7 11 13 14 11 5 1 .7
rec 10|27 24|.6 .7 1 1 .5 .3 .2 .1 .1 .1 .1 .3
rio 10|26.5 21.5|7 6 5 2.5 1 .7 .7 1 1.5 2.5 4 6
bue 25|24.5 10.5|6 5 4 3 2.5 2 2 2.5 3 4.5 5 6
hon 5|23 27|.7 .8 .9 .6 .3 .1 .1 .1 .3 .8 .8 .7
rey 20|-.5 11|.2 .2 .1 0 0 0 .1 .1 .1 .1 .1 .2
14.4 50.1 230|-2 17.5|0 .1 .3 1 4 6 7 5 1.5 .2 0 0
21 52.2 100|-4 18.5|0 0 .3 1.2 5 6 7 5 1.5 .2 0 0
20.5 54.7 10|-3 17.5|0 0 .2 .8 3 4 5 4 1.5 .3 0 0
17 51.1 120|-2 18|0 0 .3 1.2 4.5 6 7 5 1.5 .2 0 0
24 49.8 290|-4.5 18|0 0 .2 1.5 6 8 8 5.5 2 .2 0 0
30.5 50.4 170|-6 19.5|0 0 .2 1.5 5 7 7 5 1.7 .2 0 0
26 44.4 80|-3 23|0 0 .3 1.5 6 9 7 5 2 .3 .1 0
20.5 44.8 100|0 22|0 .1 .5 2 6 8 7 5 2.5 .5 .2 .1
23.3 42.7 560|-2 20|0 .1 .4 2 7 9 7 5 2.5 .6 .2 .1
16 45.8 120|-.5 21|.1 .1 .6 2 5 7 7 6 3 1 .4 .1
18.5 43 50|8 24.5|1.5 1.5 1.5 2 3 4 3.5 4 4 4 4 3
4.8 45.7 180|2.5 21|.1 .1 .5 1.5 4 6 5.5 5.5 3.5 1.2 .3 .1
5.4 43.3 20|7 24|.4 .4 .5 1 2 2 2 3 3.5 2.5 1.2 .5
-.6 44.8 30|6 20.5|.6 .5 .8 1.7 3.5 4 4 4 2.5 1.5 .8 .7
-4.5 48.4 60|6.5 16.5|.7 .5 .5 .8 1.2 1.2 1.2 1.2 1 1 .9 .8
2.2 41.4 20|9 24|.3 .3 .5 1 2 2.5 2.5 4 4.5 2.5 .8 .4
-3.8 43.4 20|9 19|1 1 1 1.5 1.7 1.7 1.8 1.8 1.5 1.2 1.5 1.2
15 37.5 20|10.5 26|1 1 1 1 1 .8 .8 1.5 2.5 3.5 2.5 2
-6.3 53.3 20|5 15.5|.1 .1 .1 .2 .6 .8 .9 .7 .3 .2 .1 .1
-2.5 54.5 120|3 15.5|.1 .1 .2 .6 1.7 2 2.5 2 1 .3 .1 .1
-3.2 56 60|3 15|.1 .1 .1 .3 1 1.2 1.5 1.2 .5 .2 .1 .1
-4.5 57.5 200|1.5 13.5|.1 .1 .1 .1 .5 .8 1 .8 .3 .2 .1 .1
5.3 60.4 20|1.5 14.5|.5 .4 .2 .1 .4 .7 1 .9 .6 .6 .6 .6
10.4 63.4 20|-3 14|.2 .2 .1 .1 .4 .9 1.5 1 .4 .2 .2 .2
19 69.6 10|-4 12|0 0 0 0 .1 .5 1 .5 .1 0 0 0
25 60.2 20|-6 17|0 0 0 .2 1.2 2.5 4 3 .8 .1 0 0
26 66.5 80|-13 14.5|0 0 0 0 .6 2 3.5 1.7 .2 0 0 0
33 68.9 50|-11 12.5|0 0 0 0 .3 1.5 2.5 1 .1 0 0 0
40.5 64.5 10|-13 16|0 0 0 .1 1.2 4 5 2.5 .4 0 0 0
24.1 57 10|-5 17|0 0 0 .5 2.5 4 5 4 1.2 .2 0 0
50 58.5 150|-14 18|0 0 0 .4 4 7 9 5 1 0 0 0
49 55.8 100|-13 19|0 0 0 .5 4 7 8 5 1 0 0 0
45 48.5 0|-8 25|0 0 0 .5 3 5 4.5 3 1 .1 0 0|.8
39.7 47.2 60|-5 23|0 0 .1 1 5 8 8 5 2 .3 0 0
60.6 56.8 250|-15 17.5|0 0 0 .4 3.5 7 9 5 .9 0 0 0
73.4 55 100|-18 19|0 0 0 .3 3 6 8 5 .8 0 0 0
104.3 52.3 450|-20 18|0 0 0 .2 1 4 6 4 .6 0 0 0
92.9 56 200|-17 18|0 0 0 .2 1.7 5 7 4 .5 0 0 0
129.7 62 100|-42 19|0 0 0 0 .7 3 4.5 2 .1 0 0 0
69 66 20|-25 14|0 0 0 0 .3 2 3.5 1 .1 0 0 0
105 72 20|-34 11|0 0 0 0 0 .4 .9 .3 0 0 0 0
170 65 50|-24 11|0 0 0 0 0 .3 .4 .1 0 0 0 0
158.6 53 50|-8 11|0 0 0 0 0 .1 .1 .2 .1 0 0 0
135 48.5 70|-21 21|0 0 0 .3 1.5 4 5 4 2 .3 0 0
131.9 43.1 80|-13 18|0 0 0 .3 .8 1.7 2 2 1.2 .5 .1 0|.7
126.6 45.8 150|-19 23|0 0 0 .7 3.5 8 9 6 3 .7 0 0
116.4 39.9 50|-4 26|0 0 .1 .8 3 8 11 8 3.5 .7 .1 0|.3
107 47.9 1300|-22 17|0 0 0 .1 .8 4 7 4.5 .7 0 0 0|.5
103 42 1100|-12 25|0 0 0 .1 .4 1.5 2.5 1.5 .3 0 0 0|.15
87.6 43.8 800|-13 24|0 0 0 .2 .9 2 3 1.5 .4 0 0 0
82 40 1000|-7 26|0 0 0 .2 .9 1.5 1.8 1.2 .3 0 0 0|.15
91 29.7 3650|-2 16|0 0 .3 1.8 6 13 17 16 11 2 0 0|.2
85 33 4900|-13 8|0 0 .1 .6 3 9 15 14 9 .8 0 0|.3
76.9 43.2 800|-6 24|0 0 .2 1.5 5 8 7 4 1.5 .3 0 0
69.2 41.3 450|0 27|0 .1 .8 2.5 4 2.5 1 .4 .4 .4 .2 .1|.7
58 38 200|2 31|.1 .1 .8 2 2.5 1 .5 .2 .2 .3 .1 .1|.6
51.4 35.7 1200|3 30|.1 .2 .9 2.5 3 .8 .6 .4 .3 .9 .5 .2|.6
44.4 33.3 40|9.5 35|.5 .6 1.2 2 1.7 .1 0 0 .1 .8 1 .5|.5
44.8 41.7 450|1.5 25|0 0 .3 2 6 7 4.5 4 2.5 .8 .1 0
32.9 39.9 890|0 23|.1 .1 .6 2.5 6.5 6 2.5 2 1.7 1.2 .3 .2
41 39.9 1800|-9 19|0 0 .2 1.5 6 7 4 3 2 1.2 .1 0
35.2 32 400|9 25|1 1 1 .8 .5 0 0 0 .1 1 1.2 1
46.7 24.7 610|14 36|.3 .4 1.2 2.5 1.7 0 0 0 0 .1 .5 .3
45 13 50|25 32|0 .1 .2 .4 .5 .4 1.5 2 1 .2 0 0
54 18 300|22 27|0 0 .1 .2 .2 .1 .1 .1 .1 .1 .1 0
77.2 28.6 220|14 31|.8 1.2 2 3 5 6 7 7 4 .5 .1 .4
74.3 31.5 210|13 32|.8 1.5 2.5 3 4 6 8 7 4 .7 .2 .4
80.3 13.1 10|25 31|.2 .1 .3 1 3.5 5 6 7 8 6 3 .7
78.5 17.4 540|22 27|.1 .4 1.5 4 6 6 3 3 5 3.5 .5 .1
79.9 6.9 10|27 28|3 4 9 14 9 3.5 2.5 2.5 4 10 10 5
91.8 26.1 60|17 29|.4 1.5 5 11 13 13 12 13 11 5 .7 .2
96.2 16.8 20|25 27.5|.1 .1 .7 4 12 8 6 7 11 11 3 .3
100.5 13.8 5|27 29|.7 1.2 3 7 12 9 9 10 14 13 4 .6
105.8 21 15|16.5 29.5|.2 .6 2 6 11 12 13 14 9 3 .5 .1
114.2 22.3 20|16 29|.2 .8 2 4.5 6 7 7 8 5 1 .2 .1
104 30.6 500|6 26|0 .1 .8 2.5 2.5 4 9 9 2 .3 0 0
114.3 30.6 25|4 29|.2 1 2.5 4 3.5 4 7 7 2 .6 .5 .1
127 37.6 60|-4 25|0 .1 .2 .8 1.5 2 3.5 4 1.5 .9 .6 .1
141.3 43.1 20|-5.5 20|.2 .1 .1 .2 .4 .7 1 1.5 1.7 1.2 .8 .4
137 36.7 50|2.5 25|3 2 1.5 1.7 1.5 2 5 5 2 1.7 4 6
121 14.6 15|26 28|.1 .1 .4 2 9 12 14 11 12 8 3 .8
106.8 -6.2 10|26.5 27|14 12 15 17 14 9 7 7 9 14 17 15
114 -1 50|27 27|14 13 17 19 18 13 12 13 15 18 20 17
140.7 -3 50|27.5 27|14 13 15 14 11 8 7 8 9 11 14 14
125 1.5 20|26.5 27|11 10 12 14 14 10 8 7 8 12 15 13
130.8 -12.4 30|28.5 25|15 13 12 5 .6 0 0 .1 1.5 7 13 15
133.9 -23.7 550|29 12|4 4 2 1 .5 .3 .3 .5 1.5 3.5 4.5 5
115.9 -32 20|24 13|.8 .8 .9 1 1.7 2 1.5 1.2 .9 .7 .9 .9
122 -28 400|29 12|3 3 2 1.2 1 .8 .6 .5 .7 1.2 2 2.5
145 -37.8 30|20 10|2 1.7 1.2 .6 .4 .2 .3 .6 1 1.5 1.7 2
153 -27.5 10|25 15|6 4 3 2 1.2 .8 .8 1.7 3 5 7 7
145 -20 250|29 18|8 7 4 1.2 .4 .3 .3 .5 1.2 3 6 8
174.8 -37 20|19.5 11|.6 .5 .5 .6 .9 1.2 1.2 .9 .7 .6 .7 .7
172.6 -43.5 20|17.5 6|.6 .4 .3 .2 .1 .1 .1 .2 .3 .5 .6 .6
3 36.8 20|11 25|1.5 1.5 1.5 1.5 1.7 1 .6 1.5 3 3 2.5 2.5
-7.6 33.6 30|12.5 22|.7 .8 .8 .9 .6 .3 .1 .2 .6 1 1.2 1
3 27 300|13 36|.1 .1 .2 .4 .6 .8 .7 1 .9 .5 .2 .1
13 25 500|13 32|0 0 .1 .1 .3 .3 .3 .3 .2 .1 0 0
25 24 200|14 31|0 0 0 .1 .1 .1 .1 .1 .1 .1 0 0
-10 22 300|18 34|0 0 .1 .1 .1 .3 .6 .9 .9 .2 .1 0
32.5 15.6 380|23 32|0 0 0 .2 .8 1.5 4 4.5 2.5 .6 0 0
-3 16.8 260|21 32|0 0 .1 .4 2 5 9 10 6 1.2 0 0
8.5 12 470|21 26|0 0 .3 3 9 12 14 13 10 2 0 0
-17.4 14.7 20|21.5 27.5|0 0 0 0 .3 3 7 8 9 3 .1 0
-13.2 8.5 20|27 26|.8 1.2 4 7 14 16 7 5 13 18 12 3
3.4 6.5 20|27 25.5|2 5 9 10 13 9 4 2 7 13 9 3
9.7 4 15|27 25|5 7 15 17 18 14 6 5 13 19 13 6
38.7 9 2350|16 15.5|1.5 3 6 9 9 14 20 19 15 4 1 .9
45.3 2 10|26.5 26|.1 .1 .3 2 1.5 .4 .3 .2 .3 1.5 2 .7
32.6 .3 1150|22 21|10 11 17 20 19 15 14 17 19 21 20 14
25.2 .5 430|25 24|11 13 18 20 20 17 16 18 20 21 19 13
18 -1 330|25.5 24.5|16 15 19 20 18 12 11 14 18 20 20 17
15.3 -4.3 300|26 22.5|15 14 18 20 13 1.2 .5 2 9 16 20 17
27.5 -11.6 1230|20 16.5|20 17 17 8 1 .1 0 .3 4 13 20 21
23.5 -9 900|22 21|18 16 18 12 3 .3 .4 3 11 18 20 19
13.2 -8.8 60|26 21|2 3 6 7 1.5 0 0 0 .6 2 3 2
39.3 -6.8 20|28 23.5|5 5 9 8 2.5 .4 .2 .3 .6 1.5 4 6
31 -17.8 1480|20.5 14|14 12 8 3 1 .3 .3 .4 2 6 11 14
28 -26.2 1700|20 10|13 10 9 4 2 .8 .7 1.5 4 11 14 15
31 -29.9 50|24.5 16.5|8 7 6 2.5 1.2 .6 .7 1.2 3 6 8 9
17.1 -22.6 1650|24 13.5|10 10 10 5 .9 .1 .1 .2 1.5 5 7 9
14.5 -23 50|18 13.5|.1 .1 .2 .1 0 0 0 0 0 0 0 .1
47.5 -18.9 1280|21 14.5|17 15 14 7 1.7 .3 .3 .5 2.5 10 15 18
-68 46 200|-12 19|0 .1 .3 .7 2 4 6 4.5 1.5 .5 .2 .1
-63.6 44.6 30|-5 18.5|.2 .1 .2 .4 .8 1.5 2.5 2 1 .6 .4 .3
-52.7 47.6 50|-4.5 15.5|.1 .1 .1 .1 .2 .4 .9 .8 .3 .2 .1 .1
-73.6 45.5 40|-10 21|.1 .1 .4 1 2.5 5 6 4.5 2 .8 .3 .1
-79.4 43.7 110|-5.5 21|.2 .3 1 2 3.5 5 6 5 2.5 1 .5 .2
-97.1 49.9 240|-19 19.5|0 0 .1 .7 3 6 7 6 2.5 .5 0 0
-94 58.8 20|-27 12|0 0 0 0 .4 1.5 3 2 .4 0 0 0
-114 51 1050|-10 16.5|0 0 .1 .6 3 6.5 8 5.5 1.5 .1 0 0
-123.1 49.3 10|3 17.5|.1 .1 .3 .6 .7 .7 .9 1 .7 .4 .3 .2
-135 60.7 700|-18 14|0 0 0 0 .4 2 2.5 .9 .1 0 0 0
-147.7 64.8 140|-24 16.5|0 0 0 0 .6 2.5 2.5 .9 .1 0 0 0
-149.9 61.2 40|-10 14.5|0 0 0 0 .1 .3 .4 .3 .1 0 0 0
-114 65 200|-28 15|0 0 0 0 .2 1.5 2.5 1 .1 0 0 0
-85 73 20|-32 5|0 0 0 0 0 0 .1 0 0 0 0 0
-75 58 100|-24 11|0 0 0 0 .2 1 2 1.2 .3 0 0 0
-45 65 50|-9 6|0 0 0 0 0 0 .1 .1 0 0 0 0
-40 75 2500|-38 -11|0 0 0 0 0 0 0 0 0 0 0 0
-90.2 38.6 140|-1 26|.6 .9 3 5.5 7 8 7 7 4 2.5 1.5 .8
-97.5 35.5 360|2.5 27.5|.5 1.2 3 5.5 9 8.5 6 6.5 4.5 3 1.2 .7
-95.4 29.8 15|11.5 28.5|2 2.5 3.5 4 7 9 11 12 8 4 2.5 2
-90.1 30 2|11.5 28|2 2.5 3 4 6 11 15 14 7 2 2 2
-84.4 33.7 310|6 26|1.2 1.7 3.5 4 6 9 11 8.5 3 1.2 1.2 .8
-82 28 10|15.5 28|1 1.7 2.5 3 7 15 21 20 13 3 1.2 1
-86.8 36.2 170|3 26|1.2 1.7 4 5 7 9 10 8 4 1.7 1.7 1
-78 38 80|1.5 25.5|.3 .5 1.5 3 5.5 7.5 9 7 3 1 .6 .3
-96 41.3 300|-6 25|.1 .4 1.5 4 7 9 8 8 5 2 .5 .2
-104.9 39.7 1610|-1 23|0 .1 .3 1.5 6 10 11 8 3 .7 .1 0
-106 35 1600|1.5 25|.1 .3 .8 1.5 4 5 11 11 4 2 .5 .2
-111.9 40.8 1290|-2 25|.3 .6 1.2 2 5 5.5 7 7.5 4 1.7 .5 .3
-112 33.4 340|12 34|.4 .6 .8 .7 1 1.2 6.5 7 3 1.2 .5 .4
-122.7 45.5 15|4 20|.1 .1 .5 .8 1.2 .8 .7 .9 .7 .3 .2 .1
-116.2 43.6 870|-1.5 24|.1 .2 .5 1 2.5 3 2.5 2.5 1.5 .5 .1 .1
-99.1 19.4 2240|13 17|.4 .6 1.7 5 10 13 16 16 11 6 1.5 .5
-106 27 1400|10 27|.2 .3 .5 .9 3 7 14 13 7 2 .5 .3
-89.6 21 10|23 28|.5 .6 1.2 2.5 6 10 15 15 13 5 1.2 .5
-90.5 14.6 1500|17 19.5|.2 .3 1.5 4 11 16 14 15 16 10 2 .5
-79.5 9 10|27 27.5|.8 .4 1 6 15 17 17 18 17 17 12 5
-76.8 18 10|25 28|.4 .3 .6 2 4 3.5 5 7 8 8 3 .7
-61.5 13 20|25.5 27.5|.2 .1 .2 .3 1 2 3 4.5 5.5 4 2 .6
-66.9 10.5 900|19 21|.3 .2 .7 2.5 6 8 9 10 10 9 5 1.2
-71.6 9.8 20|27 28.5|2 2 5 12 16 15 16 19 20 19 13 5
-75 5 1000|21 21.5|6 7 12 17 17 13 13 14 16 19 16 9
-60 -3.1 60|26 27|12 11 13 12 9 6 6 10 12 14 14 13
-48.5 -1.4 15|26 26|14 12 15 17 19 16 16 17 17 18 16 16
-70 -8 200|25.5 24|17 15 16 13 9 5 5 9 13 17 18 18
-56 -15.6 150|27 23|18 16 16 9 4 1.2 1 2.5 7 12 15 18
-47.9 -15.8 1100|21.5 19|15 13 13 7 1.5 .2 .2 .7 5 12 16 17
-39 -8 400|27 23.5|3 4 6 3.5 .6 .2 .1 .1 .2 .7 1.5 2.5
-46.6 -23.5 760|22 15.5|14 12 10 4 2 1.5 1.2 2 5 8 10 13
-51 -30 50|24.5 14|7 6 5 5 5 5.5 5.5 5.5 7 7 6 7
-57.6 -25.3 100|27.5 17.5|8 7 7 6 5 4 4 4 7 9 9 9
-65 -27 400|25.5 12|13 11 9 3 .8 .3 .3 .6 2.5 6 10 13
-77 -12 100|22 16|0 .1 .1 0 0 0 0 0 0 0 0 0
-78.5 -.2 2800|13.5 13.5|6 7 11 14 9 4 2 3 8 13 11 7
-68.1 -16.5 3700|9 5|13 11 9 5 2 .6 .6 2 6 9 11 12|.5
-70 -23.6 100|20 14|0 0 0 0 0 0 0 0 0 0 0 0|.2
-70.7 -33.4 500|21 8|.2 .1 .1 .2 .4 .6 .4 .3 .3 .2 .2 .2
-68 -38.9 270|23 6|2.5 2 1.2 .6 .3 .2 .2 .3 .6 1.2 2 2.5|.5
-70 -46 400|15 1|.3 .2 .1 .1 0 0 0 0 .1 .1 .2 .3|.6
-70.9 -53.2 30|10.5 1|0 0 0 0 0 0 0 0 0 0 0 0|.8
-58 -51.7 30|10 2|.1 .1 0 0 0 0 0 0 0 0 0 .1
0 -74 100|-4 -20|0 0 0 0 0 0 0 0 0 0 0 0
90 -68 100|0 -18|0 0 0 0 0 0 0 0 0 0 0 0
180 -78 100|-4 -26|0 0 0 0 0 0 0 0 0 0 0 0
-90 -74 100|-4 -20|0 0 0 0 0 0 0 0 0 0 0 0
-25 48 0|11 16|.4 .3 .3 .2 .2 .2 .2 .3 .4 .5 .5 .5
-40 55 0|5 11|.2 .2 .2 .1 .1 .1 .1 .1 .2 .3 .3 .3
-15 60 0|6 11.5|.3 .3 .2 .1 .1 .1 .1 .1 .2 .3 .3 .4
-50 40 0|15 22|1.2 1.2 1 .8 .8 .8 .9 1 1.2 1.3 1.3 1.3
-65 34 0|17 26|1.7 1.7 1.5 1.3 1.3 1.5 1.7 1.8 1.7 1.7 1.5 1.7
-30 32 0|18 23|.5 .4 .4 .4 .3 .2 .2 .3 .5 .7 .7 .6
-40 18 0|24 26|.2 .1 .1 .1 .1 .1 .2 .4 .6 .5 .3 .2
-28 5 0|27 27|1.2 1.2 1.7 2 2 1.7 1.5 1.5 1.5 1.7 1.7 1.3
-15 -15 0|24 22|.1 .1 .1 .1 .1 .1 .1 .1 .1 .1 .1 .1
-20 -38 0|19 13|.6 .6 .6 .7 .7 .7 .7 .6 .5 .5 .5 .5
3 56.5 0|5 14.5|.2 .1 .1 .1 .4 .7 .9 1 .8 .6 .5 .3
19 57 0|1 17|.1 0 0 .1 .7 1.2 2 2 1 .4 .1 .1
5 39.5 0|13 25|1.2 1 .9 .9 .9 .9 .8 1.7 3.5 3.5 2.5 1.7
19 35 0|15 26|1.2 1 .8 .6 .4 .2 .1 .3 1.7 3 2.5 1.7
34 43 0|6 23|.2 .2 .2 .4 1.2 2.5 2.5 2 1.7 1 .4 .3
60 12 0|25 27|.1 .1 .1 .5 1.5 .8 .3 .2 .4 .8 .7 .3
88 12 0|26 28.5|.5 .2 .4 1.5 4 3 2.5 2.5 3.5 4 2.5 1
75 -5 0|28 27.5|2 2 2.5 2.5 1.7 1.2 1 1 1.2 1.7 2 2
80 -30 0|22 16|.3 .3 .3 .3 .4 .4 .4 .3 .3 .2 .2 .2
150 35 0|14 24|1.2 1.2 1.2 .8 .7 .7 .7 .7 .8 .9 1.2 1.3
175 45 0|6 14|.2 .2 .2 .1 .1 .1 .1 .1 .2 .3 .3 .3
-150 45 0|8 14|.1 .1 .1 .1 .1 .1 .1 .1 .1 .2 .2 .2
150 12 0|27 28.5|.6 .4 .5 .7 1.2 1.5 2.5 3 3 2.5 1.7 1
-170 5 0|28 28|1 1 1 1.2 1.2 1.2 1.2 1.2 1.2 1.2 1.2 1
-130 12 0|25 27|.2 .1 .1 .3 .7 1.2 1.5 1.5 1.5 1 .5 .2
-140 -15 0|27 26|.6 .7 .7 .5 .3 .2 .1 .1 .2 .3 .4 .6
165 -15 0|28 25|2.5 2.5 2.5 1.7 1 .6 .5 .5 .7 .9 1.5 2.2
-110 -30 0|21 17|.1 .1 .1 .1 .1 .1 .1 .1 .1 .1 .1 .1
0 -55 0|2 -2|0 0 0 0 0 0 0 0 0 0 0 0
120 -52 0|5 2|0 0 0 0 0 0 0 0 0 0 0 0
-130 -55 0|6 3|0 0 0 0 0 0 0 0 0 0 0 0
0 78 0|-20 1|0 0 0 0 0 0 0 0 0 0 0 0
0 88 0|-32 0|0 0 0 0 0 0 0 0 0 0 0 0
140 80 0|-32 0|0 0 0 0 0 0 0 0 0 0 0 0`;
/** Abnahme der Temperatur mit der Höhe, °C je Kilometer */
export const JE_KM = 6;
const HOEHE = new Map<string, number>();
interface Punkt { p: number[]; mittel: number; weite: number; reich: number; blitz: number[] }
const kugel = (lon: number, lat: number) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const PUNKTE: Punkt[] = TAFEL.split('\n').map(z => {
  const [ort, t, b, r] = z.split('|'), o = ort.split(' '), [jan, jul] = t.split(' ').map(Number), stadt = o.length === 2 ? CITIES.find(c => c.id === o[0]) : null, h = Number(o.at(-1)); if (stadt) HOEHE.set(stadt.id, h);
  const lon = stadt ? stadt.lon : Number(o[0]), lat = stadt ? stadt.lat : Number(o[1]); return { p: kugel(lon, lat), mittel: (jan + jul) / 2 + h / 1000 * JE_KM, weite: (jul - jan) / 2, reich: r ? Number(r) : 1, blitz: b.split(' ').map(Number) };
});
/** Raster der Klimakarte. Zeile 0 liegt am Südpol, die Werte gelten für die Mitte der Zelle */
export const SCHRITT = 2.5, BREIT = 144, HOCH = 72; const N = BREIT * HOCH;
interface Raster { mittel: Float32Array; weite: Float32Array; reich: Float32Array; blitz: Float32Array }
let raster: Raster | null = null;
/** Nahe Punkte zählen viel, ferne wenig. Wird einmal gerechnet */
function karte(): Raster {
  if (raster) return raster; const r: Raster = { mittel: new Float32Array(N), weite: new Float32Array(N), reich: new Float32Array(N), blitz: new Float32Array(N * 12) };
  for (let j = 0; j < HOCH; j++) for (let i = 0; i < BREIT; i++) {
    const q = kugel((i + .5) * SCHRITT - 180, (j + .5) * SCHRITT - 90), z = j * BREIT + i; let W = 0;
    for (const o of PUNKTE) { const e = 2 - 2 * (q[0] * o.p[0] + q[1] * o.p[1] + q[2] * o.p[2]) + 4e-4, w = 1 / (e * e); W += w; r.mittel[z] += w * o.mittel; r.weite[z] += w * o.weite; r.reich[z] += w * o.reich; for (let m = 0; m < 12; m++) r.blitz[z * 12 + m] += w * o.blitz[m]; }
    r.mittel[z] /= W; r.weite[z] /= W; r.reich[z] /= W; for (let m = 0; m < 12; m++) r.blitz[z * 12 + m] /= W;
  }
  return raster = r;
}
/** Wert zwischen den Zellen, über die Datumsgrenze hinweg */
function lies(f: (z: number) => number, lon: number, lat: number) {
  const x = (grad180(lon) + 180) / SCHRITT - .5, y = klemm((lat + 90) / SCHRITT - .5, 0, HOCH - 1), i = Math.floor(x), j = Math.min(HOCH - 2, Math.floor(y)), a = x - i, b = y - j, Z = (u: number, v: number) => f((j + v) * BREIT + (i + u + BREIT) % BREIT);
  return (Z(0, 0) * (1 - a) + Z(1, 0) * a) * (1 - b) + (Z(0, 1) * (1 - a) + Z(1, 1) * a) * b;
}

// ---------- Wetterlagen ----------
const wuerfel = (a: number, b: number, c: number) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Weiches Rauschen von 0 bis 1. rund: So viele Zellen passen um die Erde, danach wiederholt es sich */
function rauschen(x: number, y: number, z: number, rund: number, saat: number) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), w = (t: number) => t * t * (3 - 2 * t), a = w(x - i), b = w(y - j), c = w(z - k); let s = 0;
  for (let n = 0; n < 8; n++) { const u = n & 1, v = n >> 1 & 1, t = n >> 2; s += (u ? a : 1 - a) * (v ? b : 1 - b) * (t ? c : 1 - c) * wuerfel(((i + u) % rund + rund) % rund, j + v, (k + t) * 7 + saat); } return s;
}
/** Kälte- und Wärmewellen, -1 bis 1. Sie dauern einige Tage bis Wochen */
const welle = (lon: number, lat: number, hour: number) => klemm((rauschen((lon + 180) / 30, lat / 18, hour / (TAG * 9), 12, 1) - .5) * 2.6, -1, 1);
/** Niederschlagsgebiete ziehen wie die Wolken mit rund 32 km/h nach Osten. 0 trocken, 1 starker Niederschlag */
const GEBIETE = 40, UMLAUF = 32 / 111.2 / .7;
export function niederschlag(lon: number, lat: number, hour: number) { const x = lon + 180 - hour * UMLAUF, n = .68 * rauschen(x / 360 * GEBIETE, lat / 7, hour / (TAG * 3), GEBIETE, 2) + .32 * rauschen(x / 360 * GEBIETE * 2, lat / 3.5, hour / (TAG * 2), GEBIETE * 2, 3); return glatt(.52, .72, n); }
const gang = (n: number) => Math.cos(2 * Math.PI * (n - 199) / JAHR);
const lage = (mittel: number, weite: number, lon: number, lat: number, hour: number) => { const n = jahrestag(hour), w = klemm(Math.abs(weite) / 9), welleJetzt = welle(lon, lat, hour); return { luft: mittel + weite * gang(n) + welleJetzt * 5 * w, /* Schnee kommt und geht träge: Er folgt der Luft um zehn Tage verzögert */ boden: mittel + weite * gang(n - 10) + welleJetzt * 3 * w }; };
/** Lufttemperatur im Tagesmittel. hoehe in Metern */
export function temperatur(lon: number, lat: number, hour: number, hoehe = 0) { const r = karte(); return lage(lies(z => r.mittel[z], lon, lat), lies(z => r.weite[z], lon, lat), lon, lat, hour).luft - hoehe / 1000 * JE_KM; }
/** Wie dicht der Schnee bei dieser Bodentemperatur liegt, 0 bis 1. Dieselbe Formel steht im Shader der Karte */
export const SCHNEE_AB = 2.4, SCHNEE_VOLL = -2.2;
export const decke = (t: number, reich = 1) => glatt(-SCHNEE_AB, -SCHNEE_VOLL, -t) * reich;
export function schneedecke(lon: number, lat: number, hour: number, hoehe = 0) { const r = karte(); return decke(lage(lies(z => r.mittel[z], lon, lat), lies(z => r.weite[z], lon, lat), lon, lat, hour).boden - hoehe / 1000 * JE_KM, lies(z => r.reich[z], lon, lat)); }
export function schneefall(lon: number, lat: number, hour: number, hoehe = 0) { const r = karte(); return niederschlag(lon, lat, hour) * lies(z => r.reich[z], lon, lat) * glatt(-1.5, 1, -temperatur(lon, lat, hour, hoehe)); }
/** Gewittertage je Monat, zwischen den Monatsmitten gleitend */
export function gewittertage(lon: number, lat: number, hour: number) { const r = karte(), x = jahrestag(hour) / JAHR * 12 - .5, m = Math.floor(x), t = x - m, a = (m + 12) % 12, b = (m + 1) % 12; return lies(z => r.blitz[z * 12 + a] * (1 - t) + r.blitz[z * 12 + b] * t, lon, lat); }

// ---------- Für die Karte ----------
/** Temperaturen passen so in ein Byte */
export const T_VON = -28, T_BREITE = 64;
/** Klimabild einer Stunde: Bodentemperatur auf Meereshöhe, Niederschlag, Schneereiche, Laubwechsel. Ein Byte je Wert */
export function klimabild(hour: number, aus = new Uint8Array(N * 4)) {
  const r = karte(); for (let j = 0, z = 0; j < HOCH; j++) for (let i = 0; i < BREIT; i++, z++) { const lon = (i + .5) * SCHRITT - 180, lat = (j + .5) * SCHRITT - 90, w = r.weite[z]; aus[z * 4] = klemm((lage(r.mittel[z], w, lon, lat, hour).boden - T_VON) / T_BREITE) * 255; aus[z * 4 + 1] = niederschlag(lon, lat, hour) * r.reich[z] * 255; aus[z * 4 + 2] = r.reich[z] * 255; aus[z * 4 + 3] = glatt(5, 9, Math.abs(w)) * glatt(.4, .9, r.reich[z]) * 255; } return aus;
}
/** Ortszeit, Tageszeit und Wetter einer Stadt in einer Zeile */
export function ortswetter(id: string, hour: number) {
  const c = CITIES.find(x => x.id === id)!, h = HOEHE.get(id) ?? 0, s = sonnenhoehe(c.lon, c.lat, hour), t = Math.round(temperatur(c.lon, c.lat, hour, h) + klemm(s / 12, -2.5, 4)), fall = schneefall(c.lon, c.lat, hour, h), liegt = schneedecke(c.lon, c.lat, hour, h);
  return { uhr: `${Math.floor(ortszeit(c.lon, hour))} Uhr`, zeit: tageszeit(c.lon, c.lat, hour), jahr: jahreszeit(c.lat, hour), grad: `${t < 0 ? '−' : ''}${Math.abs(t)} °C`, schnee: fall > .25 ? 'Schneefall' : liegt > .35 ? 'Schnee liegt' : '' };
}
