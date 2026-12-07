import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

for (const modern of [false, true]) {
  test(`packaged settings support ${modern ? "searchable 1.13+" : "legacy 1.8"} controls and pause after reconnect`, async () => {
    let tab: any;
    const rows: any[] = [];
    class Setting {
      name = "";
      desc = "";
      controls: any[] = [];
      constructor(_container: unknown) {
        rows.push(this);
      }
      setName(v: string) {
        this.name = v;
        return this;
      }
      setDesc(v: string) {
        this.desc = v;
        return this;
      }
      addText(cb: Function) {
        return this.control(cb);
      }
      addTextArea(cb: Function) {
        return this.control(cb);
      }
      addToggle(cb: Function) {
        return this.control(cb);
      }
      addButton(cb: Function) {
        return this.control(cb);
      }
      control(cb: Function) {
        const control: any = {
          inputEl: {},
          value: "",
          label: "",
          setValue(v: unknown) {
            this.value = v;
            return this;
          },
          setPlaceholder() {
            return this;
          },
          setButtonText(v: string) {
            this.label = v;
            return this;
          },
          onChange(fn: Function) {
            this.change = fn;
            return this;
          },
          onClick(fn: Function) {
            this.click = fn;
            return this;
          },
        };
        this.controls.push(control);
        cb(control);
        return this;
      }
    }
    class Tab {
      containerEl = {
        empty: () => {
          rows.length = 0;
        },
      };
      updates = 0;
      update() {
        this.updates++;
      }
    }
    if (!modern)
      Object.defineProperty(Tab.prototype, "update", { value: undefined });
    const app = { workspace: { onLayoutReady() {} }, vault: { on() {} } };
    class Plugin {
      app = app;
      loadData = async () => ({ enabled: false });
      saveData = async () => {};
      addStatusBarItem = () => ({ setText() {} });
      registerDomEvent() {}
      registerEvent() {}
      registerInterval() {}
      addRibbonIcon() {}
      addCommand() {}
      addSettingTab(value: unknown) {
        tab = value;
      }
    }
    const sandbox = {
      module: { exports: {} },
      exports: {},
      require: () => ({
        Plugin,
        PluginSettingTab: Tab,
        Setting,
        Modal: class {},
        Notice: class {},
        TFile: class {},
        requireApiVersion: () => modern,
      }),
      window: { setInterval: () => 1, clearInterval() {} },
      console,
    };
    vm.runInNewContext(await readFile("main.js", "utf8"), sandbox);
    const Client = (sandbox.module.exports as any).default;
    const plugin = new Client();
    await plugin.onload();
    const definitions = tab.getSettingDefinitions();
    assert.equal(definitions.length, 7);
    assert.ok(definitions.some((d: any) => d.aliases?.includes("token")));
    if (modern) {
      for (const definition of definitions) {
        const row = new Setting(null).setName(definition.name);
        definition.render(row);
      }
    } else tab.display();
    const named = (name: string) => rows.find((r) => r.name === name);
    assert.equal(named("设备令牌").controls[0].inputEl.type, "password");
    await named("同步间隔（秒）").controls[0].change("2");
    assert.equal(plugin.settings.interval, 60);
    await named("同步间隔（秒）").controls[0].change("120");
    assert.equal(plugin.settings.interval, 120);
    plugin.settings.enabled = true;
    plugin.api = async () => ({ vault: "notes", name: "Phone", files: [] });
    const connection = {
      server: "https://example.workers.dev",
      token: "new-device-token-123456789012345",
    };
    named("导入设备连接配置").controls[0].change(JSON.stringify(connection));
    await named("导入设备连接配置").controls[1].click();
    assert.equal(plugin.settings.server, connection.server);
    assert.equal(plugin.settings.token, connection.token);
    assert.equal(plugin.settings.enabled, false);
    assert.equal(plugin.settings.vault, "notes");
    if (modern) assert.equal(tab.updates, 1);
  });
}
