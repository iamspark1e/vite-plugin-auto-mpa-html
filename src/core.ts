import path from "path";
import { globSync } from 'glob';
import { UserConfig } from "vite";
import { ColoringConsole, MergedPluginOption } from "./types";
import type { TemplateEngine } from "./template-engine";

export type EntryPath = {
    value: string;
    abs: string;
    __options: EntryPathOption;
}

type EntryPathOption = {
    configName: string;
    templateName: string;
    entryName: string;
    sharedData?: object
    engine: TemplateEngine;
}

export default class Entries {
    entries: EntryPath[] = []

    configName = "config.json"
    templateName = "/index.html"
    entryName = "main.js"

    constructor(config: UserConfig, pluginOption: MergedPluginOption) {
        const _console = new ColoringConsole(1)
        if(pluginOption.experimental && Object.keys(pluginOption.experimental).length > 0) {
            _console.warn("You are using experimental features which are not stable, features may change without migration or notification!")
        }
        if(pluginOption.experimental && pluginOption.experimental.customTemplateName) {
            this.templateName = pluginOption.experimental.customTemplateName
            if(!this.templateName.startsWith("/")) {
                _console.warn("You are putting temporary entries' parent folder which may cause unexpected file lost, using this feature at your own risk!")
            }
        }
        this.entryName = pluginOption.entryName;
        const rootDir = config.root || "";
        const globPath = `**/${this.entryName}`
        const files = globSync(globPath, {cwd: rootDir, ignore: 'node_modules/**'});
        for (let i = 0; i < files.length; i++) {
            const dirname = path.dirname(files[i]);
            const fullDirname: EntryPath = {
                value: dirname.split(path.sep).join("/"),
                abs: path.resolve(rootDir, dirname),
                __options: {
                    configName: pluginOption.configName || this.configName,
                    templateName: this.templateName,
                    entryName: this.entryName,
                    sharedData: pluginOption.sharedData,
                    engine: pluginOption.engine,
                }
            }
            this.entries.push(fullDirname)
        }
    }
}
