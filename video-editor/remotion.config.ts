import { Config } from "@remotion/cli/config";

// Tudo em media/ fica acessível via staticFile("input/x.mp4"), staticFile("work/x.captions.json")...
Config.setPublicDir("./media");
Config.setVideoImageFormat("jpeg");
