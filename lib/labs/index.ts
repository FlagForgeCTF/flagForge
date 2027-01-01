// The labs, in the order the page lists them.
// shortcut: every lab is in one download, load them one at a time from about 20 labs
import type { RoomLab } from "./types";
import sqlInjection from "./sql-injection";
import idor from "./idor";

const labs: RoomLab[] = [sqlInjection, idor];
export default labs;
