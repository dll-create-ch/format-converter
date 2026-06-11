import { convertWithCloud } from "./cloudConverter.js";
import { convertLocally } from "./localConverters.js";

export async function convertFiles(route, files, settings) {
  if (route.mode === "local") {
    return convertLocally(route, files, settings);
  }
  return convertWithCloud(route, files, settings);
}
