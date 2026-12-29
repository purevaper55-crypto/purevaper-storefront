// The shop's location file, with the same facts as the old one from Rank Math.
import { SITE } from "@/lib/store/rules";
export const dynamic = "force-static";
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2" xmlns:atom="http://www.w3.org/2005/Atom"><Document><name>Locations for Pure Vaper</name><open>1</open><Folder><atom:link href="${SITE}"/>
<Placemark><name>Pure Vaper</name><description>Pure Vaper - Vape Store stocking a huge range of eLiquids and Nicotine Salts</description><address>124 City Road, EC1V 2NX, GB, London, Greater London</address><phoneNumber>+44 7735 040988</phoneNumber><atom:link href="${SITE}"/></Placemark>
</Folder></Document></kml>`, { headers: { "content-type": "application/vnd.google-earth.kml+xml; charset=utf-8" } });
