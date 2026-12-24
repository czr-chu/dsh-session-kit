window.__ModuleLoader__.load({
	id: "dsh-session-kit",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		react = __toESM(react, 1);
		//#region src/client/guards.js
		/**
		* Pure dangerous-action policy shared by the browser panel and its tests.
		*
		* The panel reads `running`, `live` and `legacy` from `GET /session-kit/list`.
		* Only a running agent counts as active. `live` means the Session is resident
		* in the DSH process (it was opened at some point); DSH keeps such Sessions in
		* memory until the app exits, so treating that as activity blocks idle
		* conversations forever. The backend uses the same rule: the
		* `workspace/session-activity` waterfall, not the in-memory store. Legacy rows
		* block compress because a rewrite requires the current event format; a
		* membership-only move does not read or rewrite the log, so it can regroup a
		* legacy Session (copy move may still skip it in the backend). These blocks
		* only keep the controls honest before a request is
		* sent; no block ever stops an agent.
		*/
		/** @typedef {{ reason: 'active' | 'legacy', count: number }} DangerBlock */
		/**
		* @param {Array<{running?: boolean, live?: boolean, legacy?: boolean}>} sessions
		* @param {'archive' | 'delete' | 'move' | 'compress' | 'workspace-archive'} action
		* @returns {DangerBlock[]}
		*/
		function dangerBlocks(sessions, action) {
			const list = Array.isArray(sessions) ? sessions : [];
			const active = list.filter((session) => session !== null && typeof session === "object" && session.running === true).length;
			const legacy = list.filter((session) => session !== null && typeof session === "object" && session.legacy === true).length;
			const blocks = [];
			if (active > 0) blocks.push({
				reason: "active",
				count: active
			});
			if (action === "compress" && legacy > 0) blocks.push({
				reason: "legacy",
				count: legacy
			});
			return blocks;
		}
		//#endregion
		//#region \0session-kit-css:src/client/styles.module.css.mjs
		const css = "._0K34_a_page{background:var(--dsw-alias-bg-base,Canvas);height:100%;color:var(--dsw-alias-label-primary);font:14px/22px var(--dsw-font-family,inherit);overflow-y:auto}._0K34_a_content{flex-direction:column;gap:18px;max-width:1120px;margin:0 auto;padding:28px 24px 56px;display:flex}._0K34_a_header-row{align-items:flex-start;gap:12px;display:flex}._0K34_a_heading{font:600 20px/28px var(--dsw-font-family,inherit);margin:0}._0K34_a_subtitle{font:13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);margin:4px 0 0}._0K34_a_search{box-sizing:border-box;border-radius:var(--dsw-radius-sm,6px);border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1,Canvas);min-width:180px;height:32px;color:var(--dsw-alias-label-primary);font:13px/20px var(--dsw-font-family,inherit);outline:none;flex:240px;padding:0 10px}._0K34_a_group{flex-direction:column;gap:6px;display:flex}._0K34_a_group-header{align-items:center;gap:8px;padding:2px 0;display:flex}._0K34_a_group-title{font:600 13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary)}._0K34_a_group-path{font:12px/18px var(--dsw-font-family-mono,ui-monospace, SFMono-Regular, Consolas, monospace);color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));text-overflow:ellipsis;white-space:nowrap;flex:auto;min-width:0;overflow:hidden}._0K34_a_group-count{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);flex:none}._0K34_a_row-wrapper{flex-direction:column;gap:4px;display:flex}._0K34_a_row{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-1,Canvas);align-items:flex-start;gap:10px;padding:8px 10px;display:flex}._0K34_a_row-main{flex:auto;align-items:flex-start;gap:10px;min-width:0;display:flex}._0K34_a_row-detail-toggle{min-width:0;color:inherit;font:inherit;text-align:left;cursor:pointer;background:0 0;border:none;flex:auto;align-items:flex-start;gap:10px;padding:0;display:flex}._0K34_a_row-actions{flex:none;align-items:center;gap:6px;display:flex}._0K34_a_row-detail{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2,Canvas);padding:8px 12px}._0K34_a_row-text{flex-direction:column;flex:auto;gap:2px;min-width:0;display:flex}._0K34_a_row-title{font:13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary);word-break:break-word}._0K34_a_row-meta{font:12px/18px var(--dsw-font-family-mono,ui-monospace, SFMono-Regular, Consolas, monospace);color:var(--dsw-alias-label-secondary);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}._0K34_a_badge{font:11px/16px var(--dsw-font-family,inherit);vertical-align:middle;border-radius:999px;flex:none;margin-left:8px;padding:0 6px;display:inline-block}._0K34_a_badge-archived{background:var(--dsw-alias-bg-layer-2,Canvas);color:var(--dsw-alias-state-warn-primary,var(--dsw-alias-label-secondary));border:1px solid var(--dsw-alias-border-l2)}._0K34_a_badge-active{color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));border:1px solid var(--dsw-alias-border-l2);background:0 0}._0K34_a_badge-legacy{color:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));border:1px solid var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));background:0 0}._0K34_a_running-dot{background:var(--dsw-alias-state-success-primary);border-radius:50%;width:7px;height:7px;margin-right:6px;display:inline-block}._0K34_a_input{flex:none;margin:2px 0 0}._0K34_a_select{box-sizing:border-box;border-radius:var(--dsw-radius-sm,6px);border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2,Canvas);height:32px;color:var(--dsw-alias-label-primary);font:13px/20px var(--dsw-font-family,inherit);padding:0 8px}._0K34_a_mode-label{cursor:pointer;font:13px/20px var(--dsw-font-family,inherit);align-items:flex-start;gap:6px;display:inline-flex}._0K34_a_mode-hint{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);display:block}._0K34_a_notice{border:1px solid var(--dsw-alias-border-l2);border-left:3px solid var(--dsw-alias-state-business-primary);border-radius:var(--dsw-radius-lg,10px);background:var(--dsw-alias-bg-layer-1,Canvas);flex-direction:column;gap:6px;padding:12px 14px;display:flex}._0K34_a_notice-title{font:600 13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary)}._0K34_a_notice-line{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);word-break:break-word}._0K34_a_empty-card{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg,10px);background:var(--dsw-alias-bg-layer-1,Canvas);font:13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);padding:18px 16px}._0K34_a_footnote{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);margin:0}._0K34_a_overlay{z-index:2147483200;background:#00000061;justify-content:center;align-items:center;padding:20px;display:flex;position:fixed;inset:0}._0K34_a_dialog{box-sizing:border-box;background:var(--dsw-alias-bg-layer-1,Canvas);border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg,10px);width:100%;max-width:480px;max-height:72vh;box-shadow:var(--dsw-shadow-md,0 8px 24px #0000002e);color:var(--dsw-alias-label-primary);font:13px/20px var(--dsw-font-family,inherit);flex-direction:column;gap:10px;padding:18px 18px 16px;display:flex;overflow-y:auto}._0K34_a_dialog-danger{border:1px solid var(--dsw-alias-state-error-primary)}._0K34_a_dialog-title{font:600 16px/24px var(--dsw-font-family,inherit);margin:0}._0K34_a_dialog-title-danger{font:600 16px/24px var(--dsw-font-family,inherit);color:var(--dsw-alias-state-error-primary);margin:0}._0K34_a_dialog-body{font:13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);margin:0}._0K34_a_dialog-list{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2,Canvas);flex-direction:column;gap:2px;max-height:160px;padding:6px 8px;display:flex;overflow-y:auto}._0K34_a_dialog-item{font:12px/18px var(--dsw-font-family-mono,ui-monospace, SFMono-Regular, Consolas, monospace);color:var(--dsw-alias-label-primary);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}._0K34_a_dialog-note{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);margin:0}._0K34_a_dialog-actions{justify-content:flex-end;gap:8px;margin-top:4px;display:flex}._0K34_a_lines{flex-direction:column;gap:2px;display:flex}._0K34_a_header-main{flex:auto;min-width:0}._0K34_a_file-selection{flex-direction:column;gap:8px;display:flex}._0K34_a_file-group{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2,Canvas);flex-direction:column;gap:4px;padding:6px 8px;display:flex}._0K34_a_file-group-header{align-items:center;gap:6px;display:flex}._0K34_a_file-group-title{min-width:0;font:600 12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary);text-overflow:ellipsis;white-space:nowrap;flex:auto;overflow:hidden}._0K34_a_file-option{cursor:pointer;font:12px/18px var(--dsw-font-family,inherit);align-items:flex-start;gap:8px;display:flex}._0K34_a_file-details{flex-direction:column;gap:1px;min-width:0;display:flex}._0K34_a_file-path{font:12px/18px var(--dsw-font-family-mono,ui-monospace, SFMono-Regular, Consolas, monospace);color:var(--dsw-alias-label-primary);word-break:break-all}._0K34_a_file-weak{font:11px/16px var(--dsw-font-family,inherit);color:var(--dsw-alias-state-warn-primary,var(--dsw-alias-label-secondary))}._0K34_a_file-evidence{font:11px/16px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));word-break:break-word}._0K34_a_dialog-parts{flex-direction:column;gap:8px;display:flex}._0K34_a_permanent-risk{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-state-error-primary);margin:0}._0K34_a_hidden-input{display:none}._0K34_a_svg-block{display:block}._0K34_a_notice-header{align-items:center;gap:8px;display:flex}._0K34_a_stats-row{flex-wrap:wrap;align-items:center;gap:8px;display:flex}._0K34_a_stat-chip{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1,Canvas);border-radius:999px;align-items:baseline;gap:6px;padding:4px 10px;display:inline-flex}._0K34_a_stat-label{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary)}._0K34_a_stat-value{font:500 13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}._0K34_a_stats-spacer{flex:auto}._0K34_a_main-grid{grid-template-columns:minmax(0,1fr) 340px;align-items:start;gap:20px;display:grid}._0K34_a_sessions-panel{flex-direction:column;gap:12px;min-width:0;display:flex}._0K34_a_tools-panel{flex-direction:column;gap:16px;min-width:0;display:flex}._0K34_a_section-header{justify-content:space-between;align-items:baseline;gap:12px;display:flex}._0K34_a_section-title{font:500 15px/24px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary);margin:0}._0K34_a_section-meta{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);white-space:nowrap}._0K34_a_sessions-toolbar{flex-direction:column;gap:10px;display:flex}._0K34_a_search-row{flex-wrap:wrap;align-items:center;gap:8px;display:flex}._0K34_a_search-row ._0K34_a_search{flex:240px}._0K34_a_select-actions{flex:none;align-items:center;gap:8px;display:flex}._0K34_a_segmented{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2,Canvas);flex-wrap:wrap;align-items:center;gap:2px;width:fit-content;max-width:100%;padding:3px;display:inline-flex}._0K34_a_segment{border-radius:calc(var(--dsw-radius-sm,6px) - 2px);height:26px;color:var(--dsw-alias-label-secondary);font:500 11px/18px var(--dsw-font-family,inherit);cursor:pointer;white-space:nowrap;background:0 0;border:none;align-items:center;gap:6px;padding:0 10px;display:inline-flex}._0K34_a_segment[aria-pressed=true]{background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-shadow-sm,none)}._0K34_a_segment-count{font:500 11px/16px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font-variant-numeric:tabular-nums}._0K34_a_selection-bar{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2,Canvas);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;display:flex}._0K34_a_selection-info{font:500 12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary)}._0K34_a_selection-actions{flex-wrap:wrap;align-items:center;gap:6px;display:flex}._0K34_a_tool-card{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg,10px);background:var(--dsw-alias-bg-layer-1,Canvas);flex-direction:column;gap:12px;padding:14px 16px;display:flex}._0K34_a_tool-card-header{flex-direction:column;gap:4px;display:flex}._0K34_a_tool-card-title{font:500 14px/22px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary);margin:0}._0K34_a_tool-card-hint{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);margin:0}._0K34_a_export-options{flex-direction:column;gap:12px;display:flex}._0K34_a_mode-grid{grid-template-columns:minmax(0,1fr);gap:8px;display:grid}._0K34_a_mode-card{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);cursor:pointer;background:0 0;align-items:flex-start;gap:8px;padding:10px;display:flex}._0K34_a_mode-card input{flex:none;margin:3px 0 0}._0K34_a_mode-card-text{flex-direction:column;gap:2px;min-width:0;display:flex}._0K34_a_mode-card-title{font:500 13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary)}._0K34_a_mode-card-active{border-color:var(--dsw-alias-brand-primary,var(--dsw-alias-state-business-primary));background:var(--dsw-alias-bg-layer-2,Canvas)}._0K34_a_option-list{flex-direction:column;gap:10px;display:flex}._0K34_a_check-row{cursor:pointer;align-items:flex-start;gap:8px;display:flex}._0K34_a_check-row input{flex:none;margin:3px 0 0}._0K34_a_check-text{min-width:0;font:13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary);flex-direction:column;gap:2px;display:flex}._0K34_a_tool-actions{flex-wrap:wrap;align-items:center;gap:8px;margin-top:2px;display:flex}._0K34_a_tabs{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2,Canvas);gap:2px;padding:3px;display:flex}._0K34_a_tab{border-radius:calc(var(--dsw-radius-sm,6px) - 2px);height:28px;color:var(--dsw-alias-label-secondary);font:500 12px/18px var(--dsw-font-family,inherit);cursor:pointer;white-space:nowrap;background:0 0;border:none;flex:1 1 0;padding:0 10px}._0K34_a_tab[aria-selected=true]{background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-shadow-sm,none)}._0K34_a_tab-panel{flex-direction:column;gap:12px;display:flex}._0K34_a_share-form{flex-direction:column;gap:8px;display:flex}._0K34_a_share-form ._0K34_a_search,._0K34_a_share-form ._0K34_a_select{box-sizing:border-box;flex:auto;width:100%;min-width:0}._0K34_a_segment:focus-visible,._0K34_a_tab:focus-visible,._0K34_a_mode-card:focus-within,._0K34_a_check-row:focus-within{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}@media (hover:hover){._0K34_a_segment:hover{background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary)}._0K34_a_mode-card:hover{background:var(--dsw-alias-bg-layer-2,Canvas)}}@media (width<=980px){._0K34_a_main-grid{grid-template-columns:minmax(0,1fr)}._0K34_a_tools-panel{order:2}._0K34_a_content{padding:20px 16px 40px}}._0K34_a_tool-card-status{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);margin:0}._0K34_a_field-column{flex-direction:column;gap:4px;display:flex}._0K34_a_field-label{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary)}._0K34_a_field-column ._0K34_a_select,._0K34_a_field-column ._0K34_a_search{box-sizing:border-box;width:100%;min-width:0}._0K34_a_field-column ._0K34_a_search{flex:none;height:32px}._0K34_a_field-error{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-state-error-primary);margin:0}._0K34_a_trash-list{flex-direction:column;gap:8px;display:flex}._0K34_a_trash-op{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2,Canvas);flex-direction:column;gap:6px;padding:10px;display:flex}._0K34_a_trash-op-head{justify-content:space-between;align-items:center;gap:8px;display:flex}._0K34_a_trash-op-title{font:500 13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}._0K34_a_trash-op-meta{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary)}._0K34_a_trash-op-actions{flex-wrap:wrap;gap:6px;display:flex}._0K34_a_sort-field{flex:none;align-items:center;gap:6px;display:inline-flex}._0K34_a_sort-label,._0K34_a_selection-hidden{color:var(--dsw-alias-text-secondary,#6b7280);white-space:nowrap;font-size:12px}._0K34_a_load-more-row{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:10px 4px 2px;display:flex}._0K34_a_load-more-info{color:var(--dsw-alias-text-secondary,#6b7280);font-size:12px}button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}._0K34_a_archive-list-header{justify-content:space-between;align-items:center;gap:8px;margin-top:4px;display:flex}._0K34_a_archive-list{flex-direction:column;gap:8px;display:flex}._0K34_a_archive-item{border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-alias-radius-m,8px);background:var(--dsw-alias-bg-l2);flex-direction:column;gap:4px;padding:10px;display:flex}._0K34_a_archive-head{justify-content:space-between;align-items:baseline;gap:8px;display:flex}._0K34_a_archive-title{font:500 13px/20px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}._0K34_a_archive-badge{background:var(--dsw-alias-bg-l3);color:var(--dsw-alias-label-secondary);border-radius:999px;flex:none;padding:1px 6px;font-size:11px;line-height:16px}._0K34_a_archive-meta{font:12px/18px var(--dsw-font-family,inherit);color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}._0K34_a_archive-actions{flex-wrap:wrap;gap:6px;display:flex}._0K34_a_tools-tabs{border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-alias-radius-m,8px);background:var(--dsw-alias-bg-l2);gap:4px;padding:4px;display:flex}._0K34_a_tools-tab{border-radius:var(--dsw-radius-sm,6px);min-width:0;color:var(--dsw-alias-label-secondary);font:500 12px/18px var(--dsw-font-family,inherit);cursor:pointer;white-space:nowrap;text-overflow:ellipsis;background:0 0;border:0;flex:1 1 0;padding:6px 4px;overflow:hidden}._0K34_a_tools-tab:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-l3)}._0K34_a_tools-tab-active,._0K34_a_tools-tab-active:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1,Canvas);box-shadow:0 0 0 1px var(--dsw-alias-border-l2)}._0K34_a_tools-tab-body{flex-direction:column;gap:16px;min-width:0;display:flex}._0K34_a_selection-guard{color:var(--dsw-alias-state-warn-primary,var(--dsw-alias-label-secondary));font:12px/18px var(--dsw-font-family,inherit);flex:100%}";
		const tagId = "dsh-session-kit/src/client/styles.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-session-kit";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var styles_module_css_default = {
			"archive-actions": "_0K34_a_archive-actions",
			"archive-badge": "_0K34_a_archive-badge",
			"archive-head": "_0K34_a_archive-head",
			"archive-item": "_0K34_a_archive-item",
			"archive-list": "_0K34_a_archive-list",
			"archive-list-header": "_0K34_a_archive-list-header",
			"archive-meta": "_0K34_a_archive-meta",
			"archive-title": "_0K34_a_archive-title",
			"badge": "_0K34_a_badge",
			"badge-active": "_0K34_a_badge-active",
			"badge-archived": "_0K34_a_badge-archived",
			"badge-legacy": "_0K34_a_badge-legacy",
			"check-row": "_0K34_a_check-row",
			"check-text": "_0K34_a_check-text",
			"content": "_0K34_a_content",
			"dialog": "_0K34_a_dialog",
			"dialog-actions": "_0K34_a_dialog-actions",
			"dialog-body": "_0K34_a_dialog-body",
			"dialog-danger": "_0K34_a_dialog-danger",
			"dialog-item": "_0K34_a_dialog-item",
			"dialog-list": "_0K34_a_dialog-list",
			"dialog-note": "_0K34_a_dialog-note",
			"dialog-parts": "_0K34_a_dialog-parts",
			"dialog-title": "_0K34_a_dialog-title",
			"dialog-title-danger": "_0K34_a_dialog-title-danger",
			"empty-card": "_0K34_a_empty-card",
			"export-options": "_0K34_a_export-options",
			"field-column": "_0K34_a_field-column",
			"field-error": "_0K34_a_field-error",
			"field-label": "_0K34_a_field-label",
			"file-details": "_0K34_a_file-details",
			"file-evidence": "_0K34_a_file-evidence",
			"file-group": "_0K34_a_file-group",
			"file-group-header": "_0K34_a_file-group-header",
			"file-group-title": "_0K34_a_file-group-title",
			"file-option": "_0K34_a_file-option",
			"file-path": "_0K34_a_file-path",
			"file-selection": "_0K34_a_file-selection",
			"file-weak": "_0K34_a_file-weak",
			"footnote": "_0K34_a_footnote",
			"group": "_0K34_a_group",
			"group-count": "_0K34_a_group-count",
			"group-header": "_0K34_a_group-header",
			"group-path": "_0K34_a_group-path",
			"group-title": "_0K34_a_group-title",
			"header-main": "_0K34_a_header-main",
			"header-row": "_0K34_a_header-row",
			"heading": "_0K34_a_heading",
			"hidden-input": "_0K34_a_hidden-input",
			"input": "_0K34_a_input",
			"lines": "_0K34_a_lines",
			"load-more-info": "_0K34_a_load-more-info",
			"load-more-row": "_0K34_a_load-more-row",
			"main-grid": "_0K34_a_main-grid",
			"mode-card": "_0K34_a_mode-card",
			"mode-card-active": "_0K34_a_mode-card-active",
			"mode-card-text": "_0K34_a_mode-card-text",
			"mode-card-title": "_0K34_a_mode-card-title",
			"mode-grid": "_0K34_a_mode-grid",
			"mode-hint": "_0K34_a_mode-hint",
			"mode-label": "_0K34_a_mode-label",
			"notice": "_0K34_a_notice",
			"notice-header": "_0K34_a_notice-header",
			"notice-line": "_0K34_a_notice-line",
			"notice-title": "_0K34_a_notice-title",
			"option-list": "_0K34_a_option-list",
			"overlay": "_0K34_a_overlay",
			"page": "_0K34_a_page",
			"permanent-risk": "_0K34_a_permanent-risk",
			"row": "_0K34_a_row",
			"row-actions": "_0K34_a_row-actions",
			"row-detail": "_0K34_a_row-detail",
			"row-detail-toggle": "_0K34_a_row-detail-toggle",
			"row-main": "_0K34_a_row-main",
			"row-meta": "_0K34_a_row-meta",
			"row-text": "_0K34_a_row-text",
			"row-title": "_0K34_a_row-title",
			"row-wrapper": "_0K34_a_row-wrapper",
			"running-dot": "_0K34_a_running-dot",
			"search": "_0K34_a_search",
			"search-row": "_0K34_a_search-row",
			"section-header": "_0K34_a_section-header",
			"section-meta": "_0K34_a_section-meta",
			"section-title": "_0K34_a_section-title",
			"segment": "_0K34_a_segment",
			"segment-count": "_0K34_a_segment-count",
			"segmented": "_0K34_a_segmented",
			"select": "_0K34_a_select",
			"select-actions": "_0K34_a_select-actions",
			"selection-actions": "_0K34_a_selection-actions",
			"selection-bar": "_0K34_a_selection-bar",
			"selection-guard": "_0K34_a_selection-guard",
			"selection-hidden": "_0K34_a_selection-hidden",
			"selection-info": "_0K34_a_selection-info",
			"sessions-panel": "_0K34_a_sessions-panel",
			"sessions-toolbar": "_0K34_a_sessions-toolbar",
			"share-form": "_0K34_a_share-form",
			"sort-field": "_0K34_a_sort-field",
			"sort-label": "_0K34_a_sort-label",
			"stat-chip": "_0K34_a_stat-chip",
			"stat-label": "_0K34_a_stat-label",
			"stat-value": "_0K34_a_stat-value",
			"stats-row": "_0K34_a_stats-row",
			"stats-spacer": "_0K34_a_stats-spacer",
			"subtitle": "_0K34_a_subtitle",
			"svg-block": "_0K34_a_svg-block",
			"tab": "_0K34_a_tab",
			"tab-panel": "_0K34_a_tab-panel",
			"tabs": "_0K34_a_tabs",
			"tool-actions": "_0K34_a_tool-actions",
			"tool-card": "_0K34_a_tool-card",
			"tool-card-header": "_0K34_a_tool-card-header",
			"tool-card-hint": "_0K34_a_tool-card-hint",
			"tool-card-status": "_0K34_a_tool-card-status",
			"tool-card-title": "_0K34_a_tool-card-title",
			"tools-panel": "_0K34_a_tools-panel",
			"tools-tab": "_0K34_a_tools-tab",
			"tools-tab-active": "_0K34_a_tools-tab-active",
			"tools-tab-body": "_0K34_a_tools-tab-body",
			"tools-tabs": "_0K34_a_tools-tabs",
			"trash-list": "_0K34_a_trash-list",
			"trash-op": "_0K34_a_trash-op",
			"trash-op-actions": "_0K34_a_trash-op-actions",
			"trash-op-head": "_0K34_a_trash-op-head",
			"trash-op-meta": "_0K34_a_trash-op-meta",
			"trash-op-title": "_0K34_a_trash-op-title"
		};
		//#endregion
		//#region src/client/index.js
		/**
		* dsh-session-kit — Client half.
		*
		* One sidebar row ("会话管理") opens a session-management panel in the main
		* column. The panel lists sessions grouped by workspace with an active/archived
		* badge per row, filters them by status and a search box, selects any subset
		* with checkboxes (plus per-group and global select all/none), and exposes both
		* per-row and batch archive / restore / trash-delete actions. Legacy-format
		* sessions additionally carry a version badge and a per-row or batch upgrade
		* action that runs DSH's official migration chain. Clicking/selecting a row
		* loads its storage detail (size across retained generations, format status,
		* archived state). Deleting a session optionally moves its best-effort related
		* files, shown per session as an experimental, individually selectable list
		* (strong evidence preselected) and guarded by a separate second confirmation;
		* permanent delete adds a distinct red second confirmation because data cannot
		* be recovered. It also exports the selection as one ZIP through
		* `POST /session-kit/export`, imports an archive through
		* `POST /session-kit/import`, and imports a DeepSeek public share link through
		* `POST /session-kit/import-share` into a chosen workspace.
		*
		* Bundled by tsdown into the closure-factory artifact `lib/client.js`; static
		* styles live in `styles.module.css` (CSS Modules) and the only runtime import
		* is `react`. Every Host string (titles, warnings, error messages) reaches the
		* DOM as a React text child, never as markup.
		*
		* @module dsh-session-kit/client
		*/
		/** Kebab-case CSS Module locals mapped to the camelCase names used below. */
		const styles = {};
		for (const [local, className] of Object.entries(styles_module_css_default)) styles[local.replace(/-([a-z])/gu, (_, letter) => letter.toUpperCase())] = className;
		const h = react.default.createElement;
		/** Dictionary namespace owned by this plugin. */
		const NS = "session-kit";
		/** Host route prefix owned by the Host half. */
		const ROUTE_PREFIX = "/session-kit";
		/** Sidebar row id and main-panel key; the row opens this panel. */
		const PANEL_ID = "session-kit";
		const zh = {
			"panel.title": "会话管理",
			"panel.subtitle": "在左侧浏览与管理会话，在右侧导出或导入。",
			"panel.statSessions": "会话",
			"panel.statWorkspaces": "工作区",
			"panel.statArchived": "已归档",
			"panel.statLegacy": "旧格式",
			"panel.tools": "工具",
			"panel.toolsTabExport": "导出",
			"panel.toolsTabWorkspaces": "工作区",
			"panel.toolsTabImport": "导入",
			"panel.toolsTabTrash": "回收站",
			"panel.toolsTabChecks": "检查",
			"panel.exportReady": "已选 {count} 个会话",
			"panel.exportNeedSelection": "先在左侧选择会话",
			"panel.exportSection": "导出",
			"panel.importSection": "导入",
			"panel.tabArchive": "会话包",
			"panel.tabShare": "DeepSeek 分享",
			"panel.exportCardHint": "打包所选会话；精简模式体积更小，全量模式保留完整历史。",
			"panel.importCardHint": "导入会话包，或从 DeepSeek 公开分享链接新建会话。",
			"panel.workspaceBackupSection": "工作区备份",
			"panel.workspaceBackupHint": "把一个工作区名下的主会话与主文件夹打包为一个 ZIP；其他环境文件夹不会包含。",
			"panel.workspaceBackupSelect": "工作区",
			"panel.workspaceBackupPlaceholder": "选择要备份的工作区",
			"panel.workspaceBackupButton": "备份工作区",
			"panel.workspaceBackuping": "正在备份工作区…",
			"panel.workspaceBackupDone": "工作区备份完成",
			"panel.workspaceBackupFailed": "工作区备份失败",
			"panel.workspaceBackupNoTarget": "请选择要备份的工作区。",
			"panel.workspaceBackupSaved": "已下载：{filename}",
			"panel.workspaceBackupNote": "会话使用完整日志（不含子代理转录；附件跟随上方 Include attachments 选项）。只包含主文件夹，其他环境文件夹、敏感文件、依赖/构建目录不会包含。",
			"panel.workspaceBackupSelectAll": "全选工作区",
			"panel.workspaceBackupSelected": "已选择 {count} 个工作区",
			"panel.workspaceBackupPartial": "已导出 {done} 个工作区，{failed} 个失败",
			"panel.workspaceBackupFailedLine": "{workspace}：{message}",
			"panel.workspaceArchiveSection": "工作区归档",
			"panel.workspaceArchiveHint": "DSH 0.4 没有工作区级归档：这里会归档该工作区的全部会话、写一份 Session Kit 重建记录，再移除工作区及其环境记录。目录、会话日志和文件保留；恢复会重建工作区并生成新的环境 id，旧会话仍指向旧环境，不会自动获得恢复后的额外文件夹。",
			"panel.workspaceArchiveSelect": "工作区",
			"panel.workspaceArchivePlaceholder": "选择要归档并移除的工作区…",
			"panel.workspaceArchiveButton": "归档会话并移除工作区…",
			"panel.workspaceArchiveNoTarget": "没有可归档的工作区。",
			"panel.workspaceArchiveActive": "该工作区有 {count} 个会话正在运行，停止后才能归档会话并移除工作区。",
			"panel.workspaceArchiveTitle": "归档会话并移除工作区",
			"panel.workspaceArchiveBody": "将归档「{title}」下的 {count} 个会话，移除工作区注册及其环境记录，并写一份 Session Kit 重建记录。目录、会话日志和工作区文件都会保留。恢复时会创建新的环境 id：旧会话仍指向旧环境，不会获得恢复后的额外文件夹；新会话才会使用恢复的环境。",
			"panel.workspaceArchiveNote": "正在运行的会话会导致归档失败并回滚。归档当前正在使用的工作区后，DSH 会离开它；从侧边栏重新打开 Session manager 即可查看重建记录并恢复。存在其他工作区的会话仍跟随本工作区环境时会被拒绝，请先用复制模式或调整归属处理。",
			"panel.workspaceArchiveConfirm": "归档并移除工作区",
			"panel.workspaceArchiveBusy": "正在归档…",
			"panel.workspaceArchiveDone": "会话已归档，工作区已移除",
			"panel.workspaceArchiveDoneLine": "「{title}」：{count} 个会话已归档",
			"panel.workspaceArchiveKept": "目录与会话日志保留在 {path}",
			"panel.workspaceArchiveRestoreHint": "可在下方“Session Kit 重建记录”中重建工作区。",
			"panel.workspaceArchiveFailed": "归档会话并移除工作区失败",
			"panel.workspaceArchiveListTitle": "Session Kit 重建记录",
			"panel.workspaceArchiveListEmpty": "还没有 Session Kit 重建记录。",
			"panel.workspaceArchiveListReload": "刷新",
			"panel.workspaceArchiveLoading": "正在读取归档记录…",
			"panel.workspaceArchiveLoadFailed": "读取重建记录失败",
			"panel.workspaceArchiveRestore": "重建工作区",
			"panel.workspaceArchiveRestoring": "正在重建…",
			"panel.workspaceArchiveRestoreTitle": "工作区已重建",
			"panel.workspaceArchiveRestoreDoneLine": "「{title}」：已重建工作区并挂回 {count} 个会话",
			"panel.workspaceArchiveRestorePartial": "有 {count} 个会话未能恢复，重建记录保留，可稍后重试。",
			"panel.workspaceArchiveRestoreResourcePartial": "还有 {count} 个环境目录未能恢复，重建记录保留，可稍后重试。",
			"panel.workspaceArchiveRestoreFailed": "重建工作区失败",
			"panel.workspaceArchiveSkipped": "未恢复 {id}：{message}",
			"panel.workspaceArchiveStatusReady": "可重建",
			"panel.workspaceArchiveStatusPartial": "部分恢复",
			"panel.workspaceArchiveMeta": "{count} 个会话 · {date}",
			"panel.importWorkspaceTarget": "目标工作区",
			"panel.importWorkspaceDefault": "默认目标（第一个工作区）",
			"panel.loading": "正在加载会话列表…",
			"panel.loadFailed": "会话列表加载失败",
			"panel.retry": "重试",
			"panel.refresh": "刷新",
			"panel.search": "搜索标题、会话 id、目录或对话内容",
			"panel.selectAll": "全选",
			"panel.selectNone": "取消全选",
			"panel.selectedCount": "已选 {selected} / 共 {total}",
			"panel.selectedHidden": "其中 {count} 个不在当前筛选结果中",
			"panel.sortBy": "排序",
			"panel.sortRecent": "最近更新",
			"panel.sortCreated": "创建时间",
			"panel.sortTitle": "标题",
			"panel.sortPath": "目录",
			"panel.loadMoreSessions": "显示更多（已显示 {shown}/{total}）",
			"panel.shownSessions": "已显示 {shown}/{total} 个会话",
			"panel.groupUngrouped": "未分组",
			"panel.untitledWorkspace": "未命名工作区",
			"panel.groupCount": "{count} 个会话",
			"panel.moreFolders": "+{count} 文件夹",
			"panel.selectGroup": "选择分组 {title}",
			"panel.untitled": "未命名会话",
			"panel.running": "运行中",
			"panel.events": "{count} 条事件",
			"panel.empty": "还没有可管理的会话。",
			"panel.emptyFilter": "没有匹配搜索条件的会话。",
			"panel.modeCompact": "精简",
			"panel.modeCompactHint": "仅保留主对话（用户消息与最终回答），体积更小。",
			"panel.modeCompressed": "压缩",
			"panel.modeCompressedHint": "保留全部事件与工具调用结构，去掉流式增量并截断超长输出。",
			"panel.modeFull": "全量",
			"panel.modeFullHint": "完整事件日志，可完整恢复工具调用与过程。",
			"panel.trashSection": "回收站",
			"panel.trashHint": "删除的会话先移入回收站；可把会话目录恢复原位，也可确认后永久清理。",
			"panel.trashReload": "刷新回收站",
			"panel.trashLoading": "正在读取回收站…",
			"panel.trashEmpty": "回收站是空的。",
			"panel.trashLoadFailed": "回收站读取失败",
			"panel.trashSummary": "{count} 个操作，共 {size}",
			"panel.trashOpMeta": "{sessions} 个会话 · {size}",
			"panel.trashRestorable": "可恢复",
			"panel.trashNotRestorable": "缺少清单",
			"panel.trashArchived": "含归档 {count}",
			"panel.trashPinned": "含置顶 {count}",
			"panel.trashRestore": "恢复",
			"panel.trashRestoring": "正在恢复…",
			"panel.trashRestoredTitle": "已从回收站恢复",
			"panel.trashRestoredCount": "已恢复 {count} 个会话",
			"panel.trashRestoredLine": "{id} → {path}",
			"panel.trashSkippedLine": "跳过 {id}：{reason}",
			"panel.trashRestoreFailed": "恢复失败",
			"panel.trashPurge": "永久清理",
			"panel.trashPurgeAll": "全部清理",
			"panel.trashPurgeTitle": "永久清理回收站",
			"panel.trashPurgeBody": "将永久删除 {count} 个操作（{size}），其中的会话目录无法恢复。",
			"panel.trashPurgeConfirm": "永久清理",
			"panel.trashPurging": "正在清理…",
			"panel.trashPurgedTitle": "回收站已清理",
			"panel.trashPurgedLine": "已删除 {count} 个操作，释放 {size}",
			"panel.trashPurgeFailed": "清理失败",
			"panel.trashReasonTargetExists": "目标目录已存在",
			"panel.trashReasonMissing": "源目录缺失",
			"panel.trashReasonNoOriginal": "清单缺少原位置",
			"panel.trashReasonUnsafe": "路径校验失败",
			"panel.trashReasonMoveFailed": "移动失败",
			"panel.trashReasonUnknown": "未知原因",
			"panel.attachmentSection": "附件引用检查",
			"panel.attachmentHint": "只读扫描最近 300 个会话，报告日志里引用但主机文件已不存在的附件；不会删除任何内容。",
			"panel.attachmentCheck": "开始检查",
			"panel.attachmentChecking": "检查中…",
			"panel.attachmentDone": "附件引用检查完成",
			"panel.attachmentClean": "没有发现无法解析的附件引用。",
			"panel.attachmentSummary": "扫描 {scanned}/{total} 个会话，共 {refs} 个引用；缺失 {missing} 个，无法验证 {unverifiable} 个",
			"panel.attachmentMissingLine": "会话 {session}：{kind} {name}（缺失）",
			"panel.attachmentKindImage": "图片",
			"panel.attachmentKindFile": "文件",
			"panel.attachments": "包含附件",
			"panel.attachmentsHint": "导出图片与文件附件。",
			"panel.exportOptions": "导出选项",
			"panel.importOptions": "导入选项",
			"panel.workspaceFiles": "包含工作区文件（仅主文件夹）",
			"panel.workspaceFilesHint": "打包所选会话跟随环境的主文件夹文件；其他文件夹不会包含，敏感文件与依赖/构建目录会自动跳过。",
			"panel.subagents": "包含子代理会话",
			"panel.subagentsHint": "一并打包所选会话的子代理日志（仅备份；导入时默认跳过）。",
			"panel.restoreWorkspaceFiles": "恢复工作区文件到目标工作区主文件夹",
			"panel.restoreWorkspaceFilesHint": "解压到所选目标工作区的主文件夹；同名文件不覆盖，冲突会列在结果提示里。",
			"panel.skipDuplicates": "跳过本机已存在的原会话",
			"panel.skipDuplicatesHint": "按归档中的原会话 id 判断；勾选后这些会话不再导入副本，未勾选只给警告。",
			"panel.workspaceRestored": "已恢复工作区文件 {count} 个（{size}）",
			"panel.workspaceSkipped": "跳过 {count} 个工作区文件",
			"panel.workspaceSkipLine": "跳过 {path}：{reason}",
			"panel.unknownPath": "未知路径",
			"panel.unknownReason": "已存在或不允许",
			"panel.moreLines": "…另有 {count} 条提示",
			"panel.legacyBadge": "旧格式 v{version}",
			"panel.legacyBadgePlain": "旧格式",
			"panel.legacyCount": "旧格式 {count}",
			"panel.upgradeLegacy": "升级旧格式",
			"panel.upgradeFormat": "升级格式",
			"panel.upgradeHint": "使用 DSH 官方迁移工具升级旧格式会话；旧代际保留。",
			"panel.migrating": "正在升级…",
			"panel.migrateFailed": "升级失败",
			"panel.migrateDone": "已升级 {count} 个旧格式会话",
			"panel.migratePartialFailed": "有 {count} 个会话升级失败",
			"panel.migrateFailureLine": "{id}：{reason}",
			"panel.migrateSuccessLine": "{id} 已升级",
			"panel.migrateCurrentLine": "{id} 已是当前格式",
			"panel.migrateAlreadyCurrent": "所选会话已是当前格式（{count} 个）",
			"panel.legacyRemaining": "仍有 {count} 个旧格式会话",
			"panel.migrateNoTarget": "当前没有旧格式会话。",
			"panel.tooManyMigrate": "一次最多升级 {max} 个会话。",
			"panel.confirmMigrateTitle": "升级旧格式会话",
			"panel.confirmMigrateBody": "将使用 DSH 官方迁移工具升级以下 {count} 个会话到当前格式；旧代际会保留，升级失败的会话保持原样。",
			"panel.migrateNote": "迁移由 DSH 官方迁移链执行，不会删除旧日志。",
			"panel.migrateItem": "{title}（v{version}）",
			"panel.migrateItemPlain": "{title}（旧格式）",
			"panel.moveToWorkspace": "移动到工作区",
			"panel.moveTitle": "移动或复制会话到工作区",
			"panel.moveModeLabel": "操作方式",
			"panel.moveModeRegroup": "调整工作区归属（保留会话 id）",
			"panel.moveModeCopy": "复制到工作区（新 id）",
			"panel.moveBody": "把 {count} 个会话复制到目标工作区（生成新会话 id），读回验证后把源会话移入回收站。正在运行的会话、子代理转录和旧格式会话会被跳过。",
			"panel.moveTargetLabel": "目标工作区",
			"panel.moveTargetLabelRegroup": "要加入的工作区",
			"panel.moveBodyRegroup": "只把 {count} 个会话的工作区归属调整到目标工作区（保留原会话 id）；不复制日志、不移入回收站，也不改变起始目录或当前跟随的文件夹。",
			"panel.moveRegroupHint": "使用 DSH 官方 detachSession/attachSession：只改项目分组；保留会话 id、日志、起始目录，以及当前跟随的 environment/change。目标工作区的文件夹不会替换它们。",
			"panel.moveCopyHint": "复制为新会话 id：在目标工作区主文件夹启动并跟随其环境；源会话移入回收站。",
			"panel.moveRegroupSourceSummary": "源会话 {count} 个；只调整工作区归属，日志和起始目录保持原位。",
			"panel.moveRegroupNote": "归属调整是非原子的两步写入；失败时会尽力恢复到原工作区。",
			"panel.moveRegroupConfirmTitle": "确认调整工作区归属",
			"panel.moveRegroupConfirmBody": "将把 {count} 个会话的工作区归属调整到目标工作区；保留会话 id、日志、起始目录和当前跟随的文件夹。",
			"panel.moveRegroupAcknowledge": "我已理解：只调整工作区归属，不复制或删除日志，也不改变起始目录或当前跟随的文件夹。",
			"panel.moveRegrouped": "会话 {id} 已调整到目标工作区（保留 id，仅调整归属）",
			"panel.moveRegroupedUnchanged": "会话 {id} 已在目标工作区",
			"panel.moveTargetPlaceholder": "选择目标工作区",
			"panel.moveNoWorkspaces": "当前没有可选择的工作区；归属调整需要已有工作区。",
			"panel.moveConfirmRegroup": "确认调整归属",
			"panel.moveConfirm": "确认复制",
			"panel.moveBusy": "处理中…",
			"panel.moveNote": "复制不会丢失对话：新副本写入并读回验证后，源会话才移入回收站；旧 id 的链接会失效，源会话可从回收站恢复。",
			"panel.moveDone": "已处理 {count} 个会话",
			"panel.movePartial": "成功 {count} 个，跳过 {skipped} 个",
			"panel.moveSourceTrashed": "{source} → {target}（源会话已移入回收站）",
			"panel.moveSourceKept": "{source} → {target}（源会话未移入回收站，见警告）",
			"panel.moveSkipLine": "跳过 {id}：{reason}",
			"panel.moveFailed": "移动会话失败",
			"panel.tooManyMove": "一次最多移动 {max} 个会话",
			"panel.moveReasonActive": "正在运行的会话",
			"panel.moveReasonSubagent": "子代理转录",
			"panel.moveReasonFormat": "旧格式",
			"panel.moveReasonRead": "读取失败",
			"panel.moveReasonWrite": "写入失败",
			"panel.moveReasonVerify": "读回验证失败",
			"panel.moveReasonUnknown": "未知原因",
			"panel.moveExistingTarget": "已有工作区",
			"panel.moveNewTarget": "新建工作区（仅复制）",
			"panel.moveNewPathLabel": "新工作区绝对路径",
			"panel.moveNewPathPlaceholder": "/绝对路径/到/工作区",
			"panel.moveNewTitleLabel": "新工作区标题（可选）",
			"panel.moveNewTitlePlaceholder": "可选标题",
			"panel.moveNewWorkspaceHint": "路径必须已存在、是目录，且不是任何工作区的主目录。新建工作区只适用于复制模式。",
			"panel.moveTargetSummary": "目标：{target}",
			"panel.moveSourceSummary": "源会话 {count} 个；复制完成后源会话移入回收站，旧 id 链接失效。",
			"panel.moveTargetInvalid": "请选择已有工作区，或填写有效的绝对路径。",
			"panel.moveConfirmTitle": "确认复制会话",
			"panel.moveConfirmBody": "将把 {count} 个会话复制到目标工作区并生成新 id，然后把源会话移入 session-kit-trash；旧 id 链接会失效。",
			"panel.moveAcknowledge": "我已理解：会生成新 id，源会话移入回收站，旧 id 链接失效。",
			"panel.compressTo": "压缩会话",
			"panel.compressTitle": "压缩会话",
			"panel.compressBody": "将生成压缩副本作为新 id，并把源会话移入 session-kit-trash；旧 id 链接会失效。",
			"panel.compressModeLabel": "压缩模式",
			"panel.compressModeCompactHint": "仅保留用户消息与最终回答；体积最小，但工具调用与过程会丢失。",
			"panel.compressModeCompressedHint": "保留全部事件与工具调用结构；清空流式增量并截断超长输出，仍可能损失细节。",
			"panel.compressSourceSummary": "源会话 {count} 个；完成后源会话移入回收站，旧 id 链接失效。",
			"panel.compressConsequence": "当前模式：{mode}；压缩是有损操作，不能原地恢复。",
			"panel.compressConfirmTitle": "确认压缩会话",
			"panel.compressConfirmBody": "为每个选中会话生成一个新 id 的压缩副本，并把源会话移入 session-kit-trash；{mode} 模式有损，旧 id 链接失效。",
			"panel.compressAcknowledge": "我已理解：会生成新 id，源会话移入回收站，旧 id 链接失效，压缩有损。",
			"panel.compressConfirm": "开始压缩",
			"panel.compressBusy": "正在压缩…",
			"panel.compressDone": "已压缩 {count} 个会话",
			"panel.compressPartial": "已压缩 {count}，跳过 {skipped}",
			"panel.compressSourceTrashed": "{source} → {target}（源会话已移入回收站）",
			"panel.compressSourceKept": "{source} → {target}（源会话保留，见警告）",
			"panel.compressFailed": "压缩失败",
			"panel.tooManyCompress": "一次最多压缩 {max} 个会话。",
			"panel.guardLegacyCompress": "{count} 个选中的会话仍是旧格式，请先升级格式再压缩。",
			"panel.confirmMigrate": "确认升级",
			"panel.confirmMore": "…另有 {count} 个会话",
			"panel.removeFiles": "同时移走该会话涉及的文件（移到回收站，实验性）",
			"panel.removeFilesHint": "仅从会话事件 best-effort 推导，可能有遗漏。",
			"panel.filesPreviewLoading": "正在推导涉及的文件…",
			"panel.filesPreviewFailed": "文件预览失败：{reason}",
			"panel.filesPreviewEmpty": "没有发现可移走的文件。",
			"panel.filesPreviewSkipped": "另有 {count} 个文件无法移走。",
			"panel.filesSkipLine": "跳过 {path}：{reason}",
			"panel.filesRiskBestEffort": "风险：文件列表只能从事件近似推导，shell/脚本产物可能遗漏。",
			"panel.filesRiskShared": "风险：被多个会话共享的文件移走后会影响其他会话。",
			"panel.filesRiskTrash": "文件只会移到回收站，不会永久删除。",
			"panel.filesItem": "{path}（{size}）",
			"panel.filesMore": "…另有 {count} 个文件",
			"panel.confirmFilesTitle": "确认移走文件并删除会话",
			"panel.confirmFilesBody": "将删除 {count} 个会话，并把 {files} 个文件（{size}）移到回收站；请再次确认。",
			"panel.confirmFilesNote": "请核对文件列表；取消不会删除任何会话或文件。",
			"panel.confirmDeleteWithFiles": "确认删除并移走文件",
			"panel.continue": "继续",
			"panel.filesMoved": "已移走 {count} 个文件（{size}）",
			"panel.filesSkipped": "跳过 {count} 个文件",
			"panel.filesTrashPath": "文件回收站：{path}",
			"panel.experimental": "实验性",
			"panel.fileSelectionExperimental": "文件推导为实验性功能：列表仅从事件近似推导，可能遗漏或误判，请逐项核对。",
			"panel.filesSelectedSummary": "已选 {count} 个文件（{size}）",
			"panel.filesSelectAll": "全选",
			"panel.filesClear": "清空",
			"panel.fileWeakHint": "弱证据：可能只是工具参数，未必真的写入",
			"panel.fileEvidence": "证据：{evidence}",
			"panel.fileGroupTitle": "{title}（{count} 个文件）",
			"panel.unknownSessionGroup": "未知会话",
			"panel.noFileSelected": "请至少勾选一个文件，或取消勾选“移走文件”。",
			"panel.permanentDelete": "永久删除（不可恢复，不进入回收站）",
			"panel.permanentRisk": "永久删除会直接擦除会话目录与选中文件，无法恢复，也不会进入 session-kit-trash。",
			"panel.confirmPermanentTitle": "永久删除会话",
			"panel.confirmPermanentBody": "将永久删除 {count} 个会话，无法恢复，也不会进入回收站。",
			"panel.confirmPermanentWithFilesBody": "将永久删除 {count} 个会话，并永久删除选中的 {files} 个文件（{size}）；无法恢复，也不会进入回收站。",
			"panel.confirmPermanent": "永久删除",
			"panel.permanentDeleting": "正在永久删除…",
			"panel.permanentDone": "已永久删除 {count} 个会话（不可恢复）",
			"panel.permanentNotice": "永久删除已完成，数据无法恢复。",
			"panel.filesRemoved": "已永久删除 {count} 个文件（{size}）",
			"panel.confirmMoreItems": "…另有 {count} 项",
			"panel.detailLoading": "正在读取会话详情…",
			"panel.detailFailed": "会话详情读取失败：{reason}",
			"panel.detailSize": "存储大小（含所有代际）：{size}",
			"panel.detailFormat": "格式状态：{status}",
			"panel.detailArchived": "归档状态：{status}",
			"panel.detailFormatCurrent": "当前格式",
			"panel.detailFormatLegacy": "旧格式",
			"panel.detailArchivedYes": "已归档",
			"panel.detailArchivedNo": "未归档",
			"panel.detailFiles": "相关文件（实验性）：{count} 个，共 {size}",
			"panel.detailFilesNone": "没有从事件中发现相关文件（尽力推导，可能遗漏）。",
			"panel.detailFilesLoading": "正在推导相关文件…",
			"panel.detailFilesFailed": "相关文件预览失败：{reason}",
			"panel.detailFileItem": "{path}（{size}{weak}）",
			"panel.detailFileWeak": " · 弱证据",
			"panel.filesPreviewMore": "…另有 {count} 个文件",
			"panel.showDetail": "查看会话详情 {title}",
			"panel.hideDetail": "收起会话详情 {title}",
			"panel.statusFilter": "状态筛选",
			"panel.statusAll": "全部",
			"panel.statusActive": "未归档",
			"panel.statusArchived": "已归档",
			"panel.statusBadgeArchived": "已归档",
			"panel.statusBadgeActive": "未归档",
			"panel.searchCount": "匹配 {matched} / 共 {total}",
			"panel.selectSession": "选择会话 {title}",
			"panel.archive": "归档会话",
			"panel.unarchive": "取消归档",
			"panel.delete": "删除",
			"panel.archiveSelected": "归档选中",
			"panel.unarchiveSelected": "恢复选中",
			"panel.deleteSelected": "删除选中",
			"panel.archiveDone": "已归档 {count} 个会话",
			"panel.unarchiveDone": "已恢复 {count} 个会话",
			"panel.deleteDone": "已删除 {count} 个会话（已移到 session-kit-trash）",
			"panel.actionFailed": "操作失败",
			"panel.guardTitle": "操作被阻止",
			"panel.guardActive": "{count} 个选中的会话正在运行，请先停止后再归档、删除、迁移或压缩。",
			"panel.guardLegacyMove": "{count} 个选中的会话仍是旧格式，请先升级格式再迁移。",
			"panel.actionPartialFailed": "有 {count} 个会话操作失败",
			"panel.actionFailureLine": "{id}：{reason}",
			"panel.actionUnknownReason": "未知错误",
			"panel.noArchivable": "选中的会话中没有未归档的会话。",
			"panel.noUnarchivable": "选中的会话中没有已归档的会话。",
			"panel.tooManySelected": "一次最多操作 {max} 个会话。",
			"panel.deleting": "正在删除…",
			"panel.confirmDeleteTitle": "删除会话",
			"panel.confirmDeleteBody": "将把以下 {count} 个会话移到 session-kit-trash 回收站，并从工作区列表中移除；这不是永久删除。",
			"panel.confirmDelete": "确认删除",
			"panel.cancel": "取消",
			"panel.deleteNote": "删除只会移动到 session-kit-trash，可稍后手动找回。",
			"panel.emptyStatusFilter": "当前状态下没有会话。",
			"panel.export": "导出所选",
			"panel.exporting": "正在导出…",
			"panel.exportFailed": "导出失败",
			"panel.exportDone": "已导出 {count} 个会话",
			"panel.import": "导入会话包",
			"panel.importing": "正在导入…",
			"panel.importFailed": "导入失败",
			"panel.importDone": "已导入 {count} 个会话",
			"panel.importSessionIds": "新会话：{ids}",
			"panel.importUnverified": "有会话写入后无法通过 DSH 读回校验，请检查警告。",
			"panel.importHint": "导入只会新建会话，不会覆盖已有会话。",
			"panel.openHint": "可在左侧会话列表中打开新会话。",
			"panel.shareTitle": "DeepSeek 分享链接导入",
			"panel.shareHint": "粘贴 chat.deepseek.com 公开分享链接或分享 id，导入为新的 DSH 会话。",
			"panel.sharePlaceholder": "https://chat.deepseek.com/share/<id> 或分享 id",
			"panel.shareWorkspace": "导入到工作区",
			"panel.shareWorkspaceDefault": "默认目标（第一个工作区）",
			"panel.shareTitleLabel": "标题（可选）",
			"panel.shareImport": "导入分享",
			"panel.shareImporting": "正在导入分享…",
			"panel.shareSuccess": "分享已导入",
			"panel.shareFailed": "分享导入失败",
			"panel.shareSessionId": "新会话：{id}",
			"panel.shareEventCount": "{count} 条事件",
			"panel.shareEmptyInput": "请输入分享链接或分享 id。",
			"panel.shareRiskPublic": "仅支持 chat.deepseek.com 的公开分享链接；内容来自公开链接。",
			"panel.shareRiskNew": "导入会新建会话，不会覆盖已有会话。",
			"panel.noSelection": "请先勾选要导出的会话。",
			"panel.dismiss": "关闭",
			"error.network": "无法连接 DSH 主机，请确认页面连接正常后重试。",
			"error.http": "请求失败（HTTP {status}）。",
			"error.empty": "这个文件是空的。",
			"error.unknown": "发生未知错误，请重试。"
		};
		const en = {
			"panel.title": "Session manager",
			"panel.subtitle": "Browse and manage sessions on the left; export or import on the right.",
			"panel.statSessions": "Sessions",
			"panel.statWorkspaces": "Workspaces",
			"panel.statArchived": "Archived",
			"panel.statLegacy": "Legacy",
			"panel.tools": "Tools",
			"panel.toolsTabExport": "Export",
			"panel.toolsTabWorkspaces": "Workspaces",
			"panel.toolsTabImport": "Import",
			"panel.toolsTabTrash": "Trash",
			"panel.toolsTabChecks": "Checks",
			"panel.exportReady": "{count} selected",
			"panel.exportNeedSelection": "Select sessions on the left first",
			"panel.exportSection": "Export",
			"panel.importSection": "Import",
			"panel.tabArchive": "Archive",
			"panel.tabShare": "DeepSeek share",
			"panel.exportCardHint": "Package the selected sessions; compact is smaller, full keeps the complete history.",
			"panel.importCardHint": "Import an archive, or create a new session from a public DeepSeek share link.",
			"panel.workspaceBackupSection": "Workspace backup",
			"panel.workspaceBackupHint": "Package one workspace’s sessions and main folder into a ZIP; other environment folders are not included.",
			"panel.workspaceBackupSelect": "Workspace",
			"panel.workspaceBackupPlaceholder": "Choose a workspace to back up",
			"panel.workspaceBackupButton": "Back up workspace",
			"panel.workspaceBackuping": "Backing up workspace…",
			"panel.workspaceBackupDone": "Workspace backup complete",
			"panel.workspaceBackupFailed": "Workspace backup failed",
			"panel.workspaceBackupNoTarget": "Choose a workspace to back up.",
			"panel.workspaceBackupSaved": "Downloaded: {filename}",
			"panel.workspaceBackupNote": "Sessions use the full log (no subagent transcripts; attachments follow the Include attachments option above). Only the main folder is included: extra environment folders, sensitive files and dependency/build directories are not included.",
			"panel.workspaceBackupSelectAll": "Select all workspaces",
			"panel.workspaceBackupSelected": "{count} workspace(s) selected",
			"panel.workspaceBackupPartial": "Exported {done} workspace(s), {failed} failed",
			"panel.workspaceBackupFailedLine": "{workspace}: {message}",
			"panel.workspaceArchiveSection": "Workspace archive",
			"panel.workspaceArchiveHint": "DSH 0.4 has no workspace archive. This archives all sessions, writes a Session Kit reconstruction record, then removes the workspace and its environment record. Directories, logs and files stay. Restore creates a new environment id: existing sessions keep the old environment and do not gain restored extra folders; only new sessions use the restored environment.",
			"panel.workspaceArchiveSelect": "Workspace",
			"panel.workspaceArchivePlaceholder": "Choose a workspace to archive and remove…",
			"panel.workspaceArchiveButton": "Archive sessions & remove workspace…",
			"panel.workspaceArchiveNoTarget": "No workspace can be archived.",
			"panel.workspaceArchiveActive": "{count} session(s) in this workspace are still running; stop them before archiving sessions and removing the workspace.",
			"panel.workspaceArchiveTitle": "Archive sessions & remove workspace",
			"panel.workspaceArchiveBody": "Archive the {count} session(s) under “{title}”, remove the workspace registration and its environment record, and write a Session Kit reconstruction record. Directories, session logs and workspace files are kept. Restore creates a new environment id: existing sessions keep the old environment and do not gain restored extra folders; only new sessions use the restored environment.",
			"panel.workspaceArchiveNote": "An active session aborts the archive and rolls it back. Archiving the workspace DSH currently uses makes DSH leave it; reopen Session manager from the sidebar to see the reconstruction record and restore. If sessions in another workspace still follow this workspace’s environment, the archive is refused; move them back or use copy mode first.",
			"panel.workspaceArchiveConfirm": "Archive & remove workspace",
			"panel.workspaceArchiveBusy": "Archiving…",
			"panel.workspaceArchiveDone": "Sessions archived, workspace removed",
			"panel.workspaceArchiveDoneLine": "“{title}”: {count} session(s) archived",
			"panel.workspaceArchiveKept": "Directory and session logs kept at {path}",
			"panel.workspaceArchiveRestoreHint": "Reconstruct it from “Session Kit reconstruction records” below.",
			"panel.workspaceArchiveFailed": "Archiving sessions and removing workspace failed",
			"panel.workspaceArchiveListTitle": "Session Kit reconstruction records",
			"panel.workspaceArchiveListEmpty": "No Session Kit reconstruction records yet.",
			"panel.workspaceArchiveListReload": "Refresh",
			"panel.workspaceArchiveLoading": "Reading archive records…",
			"panel.workspaceArchiveLoadFailed": "Reading reconstruction records failed",
			"panel.workspaceArchiveRestore": "Reconstruct workspace",
			"panel.workspaceArchiveRestoring": "Reconstructing…",
			"panel.workspaceArchiveRestoreTitle": "Workspace reconstructed",
			"panel.workspaceArchiveRestoreDoneLine": "“{title}”: workspace reconstructed and {count} session(s) reattached",
			"panel.workspaceArchiveRestorePartial": "{count} session(s) could not be restored; the record is kept for a retry.",
			"panel.workspaceArchiveRestoreResourcePartial": "{count} environment folder(s) could not be restored; the record is kept for a retry.",
			"panel.workspaceArchiveRestoreFailed": "Workspace reconstruction failed",
			"panel.workspaceArchiveSkipped": "Not restored {id}: {message}",
			"panel.workspaceArchiveStatusReady": "Reconstructable",
			"panel.workspaceArchiveStatusPartial": "Partial",
			"panel.workspaceArchiveMeta": "{count} session(s) · {date}",
			"panel.importWorkspaceTarget": "Target workspace",
			"panel.importWorkspaceDefault": "Default target (first workspace)",
			"panel.loading": "Loading sessions…",
			"panel.loadFailed": "Could not load sessions",
			"panel.retry": "Retry",
			"panel.refresh": "Refresh",
			"panel.search": "Search title, session id, directory or conversation content",
			"panel.selectAll": "Select all",
			"panel.selectNone": "Select none",
			"panel.selectedCount": "{selected} selected of {total}",
			"panel.selectedHidden": "{count} selected item(s) are outside the current filter",
			"panel.sortBy": "Sort",
			"panel.sortRecent": "Recently updated",
			"panel.sortCreated": "Created",
			"panel.sortTitle": "Title",
			"panel.sortPath": "Directory",
			"panel.loadMoreSessions": "Show more ({shown}/{total} shown)",
			"panel.shownSessions": "{shown}/{total} sessions shown",
			"panel.groupUngrouped": "Ungrouped",
			"panel.untitledWorkspace": "Untitled workspace",
			"panel.groupCount": "{count} sessions",
			"panel.moreFolders": "+{count} folders",
			"panel.selectGroup": "Select group {title}",
			"panel.untitled": "Untitled session",
			"panel.running": "Running",
			"panel.events": "{count} events",
			"panel.empty": "No sessions to manage yet.",
			"panel.emptyFilter": "No sessions match this search.",
			"panel.modeCompact": "Compact",
			"panel.modeCompactHint": "Main conversation only (user messages and final answers); smaller archives.",
			"panel.modeCompressed": "Compressed",
			"panel.modeCompressedHint": "Keeps every event and tool call, drops streamed deltas and truncates oversized output.",
			"panel.modeFull": "Full",
			"panel.modeFullHint": "Complete event log; keeps tool calls and process history.",
			"panel.trashSection": "Trash",
			"panel.trashHint": "Deleted sessions move to the trash first; restore the session directories or purge after confirmation.",
			"panel.trashReload": "Refresh trash",
			"panel.trashLoading": "Reading the trash…",
			"panel.trashEmpty": "The trash is empty.",
			"panel.trashLoadFailed": "Could not read the trash",
			"panel.trashSummary": "{count} operations, {size}",
			"panel.trashOpMeta": "{sessions} sessions · {size}",
			"panel.trashRestorable": "Restorable",
			"panel.trashNotRestorable": "Manifest missing",
			"panel.trashArchived": "archived {count}",
			"panel.trashPinned": "pinned {count}",
			"panel.trashRestore": "Restore",
			"panel.trashRestoring": "Restoring…",
			"panel.trashRestoredTitle": "Restored from trash",
			"panel.trashRestoredCount": "Restored {count} sessions",
			"panel.trashRestoredLine": "{id} → {path}",
			"panel.trashSkippedLine": "Skipped {id}: {reason}",
			"panel.trashRestoreFailed": "Restore failed",
			"panel.trashPurge": "Purge",
			"panel.trashPurgeAll": "Purge all",
			"panel.trashPurgeTitle": "Permanently purge the trash",
			"panel.trashPurgeBody": "Permanently deletes {count} operations ({size}); their session directories cannot be recovered.",
			"panel.trashPurgeConfirm": "Purge permanently",
			"panel.trashPurging": "Purging…",
			"panel.trashPurgedTitle": "Trash purged",
			"panel.trashPurgedLine": "Removed {count} operations, freed {size}",
			"panel.trashPurgeFailed": "Purge failed",
			"panel.trashReasonTargetExists": "target directory already exists",
			"panel.trashReasonMissing": "source directory missing",
			"panel.trashReasonNoOriginal": "manifest lacks the original location",
			"panel.trashReasonUnsafe": "path validation failed",
			"panel.trashReasonMoveFailed": "move failed",
			"panel.trashReasonUnknown": "unknown reason",
			"panel.attachmentSection": "Attachment reference check",
			"panel.attachmentHint": "Read-only scan of up to 300 recent sessions; reports references whose host file is gone. Nothing is deleted.",
			"panel.attachmentCheck": "Run check",
			"panel.attachmentChecking": "Checking…",
			"panel.attachmentDone": "Attachment reference check finished",
			"panel.attachmentClean": "No unresolved attachment references were found.",
			"panel.attachmentSummary": "Scanned {scanned}/{total} sessions, {refs} references; {missing} missing, {unverifiable} unverifiable",
			"panel.attachmentMissingLine": "Session {session}: {kind} {name} (missing)",
			"panel.attachmentKindImage": "image",
			"panel.attachmentKindFile": "file",
			"panel.attachments": "Include attachments",
			"panel.attachmentsHint": "Pack referenced images and files.",
			"panel.exportOptions": "Export options",
			"panel.importOptions": "Import options",
			"panel.workspaceFiles": "Include workspace files (main folder only)",
			"panel.workspaceFilesHint": "Pack the main folder of each selected session's followed environment; extra folders are not included, and sensitive files and dependency/build directories are skipped.",
			"panel.subagents": "Include subagent sessions",
			"panel.subagentsHint": "Pack subagent logs of the selected sessions (backup only; import skips them).",
			"panel.restoreWorkspaceFiles": "Restore workspace files into the target workspace main folder",
			"panel.skipDuplicates": "Skip sessions that already exist locally",
			"panel.skipDuplicatesHint": "Compares against the source session id in the archive; when unchecked, duplicates are only reported as warnings.",
			"panel.restoreWorkspaceFilesHint": "Extract into the selected target workspace main folder; existing files are never overwritten and conflicts are listed.",
			"panel.workspaceRestored": "Restored {count} workspace files ({size})",
			"panel.workspaceSkipped": "Skipped {count} workspace files",
			"panel.workspaceSkipLine": "Skipped {path}: {reason}",
			"panel.unknownPath": "unknown path",
			"panel.unknownReason": "exists or not allowed",
			"panel.moreLines": "…and {count} more notes",
			"panel.legacyBadge": "Legacy format v{version}",
			"panel.legacyBadgePlain": "Legacy format",
			"panel.legacyCount": "{count} legacy",
			"panel.upgradeLegacy": "Upgrade legacy",
			"panel.upgradeFormat": "Upgrade format",
			"panel.upgradeHint": "Upgrade legacy sessions with DSH's official migration; the old generation is preserved.",
			"panel.migrating": "Upgrading…",
			"panel.migrateFailed": "Upgrade failed",
			"panel.migrateDone": "Upgraded {count} legacy sessions",
			"panel.migratePartialFailed": "{count} sessions failed to upgrade",
			"panel.migrateFailureLine": "{id}: {reason}",
			"panel.migrateSuccessLine": "{id} upgraded",
			"panel.migrateCurrentLine": "{id} is already current",
			"panel.migrateAlreadyCurrent": "Selected sessions are already current ({count})",
			"panel.legacyRemaining": "{count} legacy sessions remain",
			"panel.migrateNoTarget": "No legacy sessions to upgrade.",
			"panel.tooManyMigrate": "At most {max} sessions can be upgraded at once.",
			"panel.confirmMigrateTitle": "Upgrade legacy sessions",
			"panel.confirmMigrateBody": "Upgrade {count} session(s) to the current format with DSH's official migration; the old generation is preserved and failed sessions stay unchanged.",
			"panel.migrateNote": "Migration runs through DSH's official migration chain and never deletes the old logs.",
			"panel.migrateItem": "{title} (v{version})",
			"panel.migrateItemPlain": "{title} (legacy format)",
			"panel.moveToWorkspace": "Move to workspace",
			"panel.moveTitle": "Move or copy sessions to a workspace",
			"panel.moveModeLabel": "Action",
			"panel.moveModeRegroup": "Adjust workspace membership (keep session id)",
			"panel.moveModeCopy": "Copy to workspace (new id)",
			"panel.moveBody": "Copy {count} session(s) into the target workspace under new ids, verify each copy, then move the sources to the trash. Running sessions, subagent transcripts and older-format logs are skipped.",
			"panel.moveTargetLabel": "Destination workspace",
			"panel.moveTargetLabelRegroup": "Workspace to join",
			"panel.moveBodyRegroup": "Change the workspace membership of {count} session(s) (keep the original ids); no log copy, no trash move, and the start folder or followed folders stay unchanged.",
			"panel.moveRegroupHint": "Uses the official DSH detachSession/attachSession: only grouping changes; the session id, log, start folder and recorded environment/change stay. The target workspace folders do not replace them.",
			"panel.moveCopyHint": "Creates new session ids that start in the target workspace main folder and follow its environment; the source sessions go to Trash.",
			"panel.moveRegroupSourceSummary": "{count} source session(s); only workspace membership changes, logs stay in place.",
			"panel.moveRegroupNote": "Membership change is a non-atomic two-write operation; the plugin tries to restore the source membership on failure.",
			"panel.moveRegroupConfirmTitle": "Confirm membership change",
			"panel.moveRegroupConfirmBody": "Change {count} session(s) to the target workspace; keep session ids, logs, start folder and followed folders.",
			"panel.moveRegroupAcknowledge": "I understand: only workspace membership changes; no log is copied/deleted and the start or followed folders stay unchanged.",
			"panel.moveRegrouped": "Session {id} moved to the target workspace (id kept; membership only)",
			"panel.moveRegroupedUnchanged": "Session {id} is already in the target workspace",
			"panel.moveTargetPlaceholder": "Choose a destination workspace",
			"panel.moveNoWorkspaces": "No existing workspace is available; membership changes require an existing workspace.",
			"panel.moveConfirmRegroup": "Change membership",
			"panel.moveConfirm": "Copy sessions",
			"panel.moveBusy": "Working…",
			"panel.moveNote": "A copy keeps the conversation: the source is trashed only after the new copy reads back, old-id links stop working, and the source can be restored from the trash.",
			"panel.moveDone": "Processed {count} session(s)",
			"panel.movePartial": "Done {count}, skipped {skipped}",
			"panel.moveSourceTrashed": "{source} → {target} (source moved to trash)",
			"panel.moveSourceKept": "{source} → {target} (source kept in place; see warnings)",
			"panel.moveSkipLine": "Skipped {id}: {reason}",
			"panel.moveFailed": "Moving sessions failed",
			"panel.tooManyMove": "At most {max} sessions can be moved at once",
			"panel.moveReasonActive": "running session",
			"panel.moveReasonSubagent": "subagent transcript",
			"panel.moveReasonFormat": "legacy format",
			"panel.moveReasonRead": "read failed",
			"panel.moveReasonWrite": "write failed",
			"panel.moveReasonVerify": "read-back verification failed",
			"panel.moveReasonUnknown": "unknown reason",
			"panel.moveExistingTarget": "Existing workspace",
			"panel.moveNewTarget": "New workspace (copy only)",
			"panel.moveNewPathLabel": "New workspace absolute path",
			"panel.moveNewPathPlaceholder": "/absolute/path/to/workspace",
			"panel.moveNewTitleLabel": "New workspace title (optional)",
			"panel.moveNewTitlePlaceholder": "Optional title",
			"panel.moveNewWorkspaceHint": "The path must already exist, be a directory, and not be the main folder of any workspace. A new workspace is only available in copy mode.",
			"panel.moveTargetSummary": "Target: {target}",
			"panel.moveSourceSummary": "{count} source session(s); after the copy the sources go to the trash and old-id links stop working.",
			"panel.moveTargetInvalid": "Choose an existing workspace or enter a valid absolute path.",
			"panel.moveConfirmTitle": "Confirm copying sessions",
			"panel.moveConfirmBody": "Copy {count} session(s) into the target workspace under new ids, then move the sources to session-kit-trash; old-id links stop working.",
			"panel.moveAcknowledge": "I understand: new ids are created, the sources go to the trash, and old-id links stop working.",
			"panel.compressTo": "Compress sessions",
			"panel.compressTitle": "Compress sessions",
			"panel.compressBody": "Create compressed copies under new ids, then move the sources to session-kit-trash; old-id links stop working.",
			"panel.compressModeLabel": "Compression mode",
			"panel.compressModeCompactHint": "Keep only user messages and final answers; smallest, but tool calls and process are lost.",
			"panel.compressModeCompressedHint": "Keep every event and tool-call structure; streamed deltas are dropped and oversized output truncated, so details can still be lost.",
			"panel.compressSourceSummary": "{count} source session(s); after compression the sources go to the trash and old-id links stop working.",
			"panel.compressConsequence": "Mode: {mode}; this is lossy and cannot be undone in place.",
			"panel.compressConfirmTitle": "Confirm compressing sessions",
			"panel.compressConfirmBody": "Create one compressed copy per selected session with a new id, then move the sources to session-kit-trash; {mode} is lossy and old-id links stop working.",
			"panel.compressAcknowledge": "I understand: new ids are created, the sources go to the trash, old-id links stop working, and compression is lossy.",
			"panel.compressConfirm": "Compress now",
			"panel.compressBusy": "Compressing…",
			"panel.compressDone": "Compressed {count} session(s)",
			"panel.compressPartial": "Compressed {count}, skipped {skipped}",
			"panel.compressSourceTrashed": "{source} → {target} (source moved to trash)",
			"panel.compressSourceKept": "{source} → {target} (source kept in place; see warnings)",
			"panel.compressFailed": "Compress failed",
			"panel.tooManyCompress": "At most {max} sessions can be compressed at once.",
			"panel.guardLegacyCompress": "{count} selected session(s) still use the legacy format; upgrade them before compressing.",
			"panel.confirmMigrate": "Upgrade",
			"panel.confirmMore": "…and {count} more sessions",
			"panel.removeFiles": "Also move related files (to trash, experimental)",
			"panel.removeFilesHint": "Derived best-effort from session events; some files may be missed.",
			"panel.filesPreviewLoading": "Deriving related files…",
			"panel.filesPreviewFailed": "File preview failed: {reason}",
			"panel.filesPreviewEmpty": "No movable files were found.",
			"panel.filesPreviewSkipped": "{count} more files cannot be moved.",
			"panel.filesSkipLine": "Skipped {path}: {reason}",
			"panel.filesRiskBestEffort": "Risk: the list is approximated from events; shell/script output can be missed.",
			"panel.filesRiskShared": "Risk: moving a file shared by several sessions affects the other sessions.",
			"panel.filesRiskTrash": "Files are only moved to the trash, never erased.",
			"panel.filesItem": "{path} ({size})",
			"panel.filesMore": "…and {count} more files",
			"panel.confirmFilesTitle": "Move files and delete sessions",
			"panel.confirmFilesBody": "Delete {count} session(s) and move {files} file(s) ({size}) to the trash; confirm again.",
			"panel.confirmFilesNote": "Review the file list; cancelling deletes no session and no file.",
			"panel.confirmDeleteWithFiles": "Delete and move files",
			"panel.continue": "Continue",
			"panel.filesMoved": "Moved {count} files ({size})",
			"panel.filesSkipped": "Skipped {count} files",
			"panel.filesTrashPath": "Files trash: {path}",
			"panel.experimental": "Experimental",
			"panel.fileSelectionExperimental": "File derivation is experimental: the list is approximated from events and may miss or misjudge files. Review each entry.",
			"panel.filesSelectedSummary": "{count} files selected ({size})",
			"panel.filesSelectAll": "Select all",
			"panel.filesClear": "Clear",
			"panel.fileWeakHint": "Weak evidence: a tool argument, not proof the file was written",
			"panel.fileEvidence": "Evidence: {evidence}",
			"panel.fileGroupTitle": "{title} ({count} files)",
			"panel.unknownSessionGroup": "Unknown session",
			"panel.noFileSelected": "Select at least one file, or uncheck \"move files\".",
			"panel.permanentDelete": "Permanent delete (unrecoverable, skips trash)",
			"panel.permanentRisk": "Permanent delete erases the session directories and selected files irreversibly and never enters session-kit-trash.",
			"panel.confirmPermanentTitle": "Permanently delete sessions",
			"panel.confirmPermanentBody": "Permanently delete {count} session(s). This cannot be recovered and never enters the trash.",
			"panel.confirmPermanentWithFilesBody": "Permanently delete {count} session(s) and the selected {files} file(s) ({size}). This cannot be recovered and never enters the trash.",
			"panel.confirmPermanent": "Delete permanently",
			"panel.permanentDeleting": "Deleting permanently…",
			"panel.permanentDone": "Permanently deleted {count} session(s) (unrecoverable)",
			"panel.permanentNotice": "Permanent deletion finished; the data cannot be recovered.",
			"panel.filesRemoved": "Permanently deleted {count} files ({size})",
			"panel.confirmMoreItems": "…and {count} more items",
			"panel.detailLoading": "Loading session detail…",
			"panel.detailFailed": "Could not load session detail: {reason}",
			"panel.detailSize": "Storage size (all generations): {size}",
			"panel.detailFormat": "Format status: {status}",
			"panel.detailArchived": "Archived: {status}",
			"panel.detailFormatCurrent": "current",
			"panel.detailFormatLegacy": "legacy",
			"panel.detailArchivedYes": "archived",
			"panel.detailArchivedNo": "not archived",
			"panel.detailFiles": "Related files (experimental): {count}, {size} total",
			"panel.detailFilesNone": "No related files derived from events (best-effort; some may be missed).",
			"panel.detailFilesLoading": "Deriving related files…",
			"panel.detailFilesFailed": "Related-file preview failed: {reason}",
			"panel.detailFileItem": "{path} ({size}{weak})",
			"panel.detailFileWeak": " · weak evidence",
			"panel.filesPreviewMore": "…and {count} more files",
			"panel.showDetail": "Show session detail for {title}",
			"panel.hideDetail": "Hide session detail for {title}",
			"panel.statusFilter": "Status",
			"panel.statusAll": "All",
			"panel.statusActive": "Active",
			"panel.statusArchived": "Archived",
			"panel.statusBadgeArchived": "Archived",
			"panel.statusBadgeActive": "Active",
			"panel.searchCount": "{matched} matched of {total}",
			"panel.selectSession": "Select session {title}",
			"panel.archive": "Archive session",
			"panel.unarchive": "Unarchive",
			"panel.delete": "Delete",
			"panel.archiveSelected": "Archive selected",
			"panel.unarchiveSelected": "Restore selected",
			"panel.deleteSelected": "Delete selected",
			"panel.archiveDone": "Archived {count} sessions",
			"panel.unarchiveDone": "Restored {count} sessions",
			"panel.deleteDone": "Deleted {count} sessions (moved to session-kit-trash)",
			"panel.actionFailed": "Action failed",
			"panel.guardTitle": "Action blocked",
			"panel.guardActive": "{count} selected session(s) are still running; stop them before archiving, deleting, moving or compressing.",
			"panel.guardLegacyMove": "{count} selected session(s) still use the legacy format; upgrade them before moving.",
			"panel.actionPartialFailed": "{count} sessions failed",
			"panel.actionFailureLine": "{id}: {reason}",
			"panel.actionUnknownReason": "unknown error",
			"panel.noArchivable": "No selected session is active.",
			"panel.noUnarchivable": "No selected session is archived.",
			"panel.tooManySelected": "At most {max} sessions can be handled at once.",
			"panel.deleting": "Deleting…",
			"panel.confirmDeleteTitle": "Delete sessions",
			"panel.confirmDeleteBody": "Move {count} session(s) to the session-kit-trash folder and remove them from the workspace list; this is not a permanent erase.",
			"panel.confirmDelete": "Delete",
			"panel.cancel": "Cancel",
			"panel.deleteNote": "Deletion only moves files to session-kit-trash; recover them there later.",
			"panel.emptyStatusFilter": "No sessions in this status.",
			"panel.export": "Export selected",
			"panel.exporting": "Exporting…",
			"panel.exportFailed": "Export failed",
			"panel.exportDone": "Exported {count} sessions",
			"panel.import": "Import archive",
			"panel.importing": "Importing…",
			"panel.importFailed": "Import failed",
			"panel.importDone": "Imported {count} sessions",
			"panel.importSessionIds": "New sessions: {ids}",
			"panel.importUnverified": "Some sessions were written but failed to read back; check the warnings.",
			"panel.importHint": "Import only creates new sessions; it never overwrites an existing one.",
			"panel.openHint": "Open the new sessions from the session list on the left.",
			"panel.shareTitle": "DeepSeek share link import",
			"panel.shareHint": "Paste a public chat.deepseek.com share link or share id to import it as a new DSH session.",
			"panel.sharePlaceholder": "https://chat.deepseek.com/share/<id> or a share id",
			"panel.shareWorkspace": "Import into workspace",
			"panel.shareWorkspaceDefault": "Default target (first workspace)",
			"panel.shareTitleLabel": "Title (optional)",
			"panel.shareImport": "Import share",
			"panel.shareImporting": "Importing share…",
			"panel.shareSuccess": "Share imported",
			"panel.shareFailed": "Share import failed",
			"panel.shareSessionId": "New session: {id}",
			"panel.shareEventCount": "{count} events",
			"panel.shareEmptyInput": "Enter a share link or share id.",
			"panel.shareRiskPublic": "Only public chat.deepseek.com share links are supported; content comes from the public link.",
			"panel.shareRiskNew": "Import creates a new session and never overwrites an existing one.",
			"panel.noSelection": "Select at least one session to export.",
			"panel.dismiss": "Dismiss",
			"error.network": "Cannot reach the DSH host. Check the page connection and try again.",
			"error.http": "Request failed (HTTP {status}).",
			"error.empty": "This file is empty.",
			"error.unknown": "Something went wrong. Please try again."
		};
		const T = {
			labelPrimary: "var(--dsw-alias-label-primary)",
			labelSecondary: "var(--dsw-alias-label-secondary)",
			labelTertiary: "var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary))",
			bgBase: "var(--dsw-alias-bg-base, Canvas)",
			bgLayer1: "var(--dsw-alias-bg-layer-1, Canvas)",
			bgLayer2: "var(--dsw-alias-bg-layer-2, Canvas)",
			border: "var(--dsw-alias-border-l2)",
			brand: "var(--dsw-alias-brand-primary, var(--dsw-alias-state-business-primary))",
			hoverFill: "var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12))",
			error: "var(--dsw-alias-state-error-primary)",
			success: "var(--dsw-alias-state-success-primary)",
			warn: "var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-secondary))",
			focusRing: "var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary))",
			radius: "var(--dsw-radius-sm, 6px)",
			radiusLg: "var(--dsw-radius-lg, 10px)",
			mono: "var(--dsw-font-family-mono, ui-monospace, SFMono-Regular, Consolas, monospace)",
			font: "var(--dsw-font-family, inherit)"
		};
		/** Replace `{name}` placeholders from a plain values object. */
		function formatTemplate(template, params) {
			if (params === void 0 || params === null || typeof params !== "object") return template;
			return template.replace(/\{([A-Za-z0-9_]+)\}/gu, (match, name) => Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match);
		}
		/** Chinese-dictionary translator used when the slot supplies no `t`. */
		function fallbackTranslate(key, params) {
			return formatTemplate(Object.prototype.hasOwnProperty.call(zh, key) ? zh[key] : key, params);
		}
		/** Bind the slot's translator, falling back to the local dictionary. */
		function translatorOf(t) {
			if (typeof t !== "function") return fallbackTranslate;
			return (key, params) => {
				const value = t(key, params);
				return typeof value === "string" && value !== "" ? value : fallbackTranslate(key, params);
			};
		}
		/** Absolute URL of one Host route on the page's own origin. */
		function hostUrl(path) {
			return new URL(`${ROUTE_PREFIX}${path}`, window.location.href).toString();
		}
		/** A failure carrying either the Host payload or the transport status. */
		function requestFailure(payload, status) {
			const hasPayload = payload !== null && typeof payload === "object";
			const message = hasPayload && typeof payload.message === "string" && payload.message.trim() !== "" ? payload.message.trim() : `HTTP ${String(status)}`;
			const failure = new Error(message);
			failure.code = hasPayload && typeof payload.code === "string" ? payload.code : "";
			failure.httpStatus = status;
			return failure;
		}
		/** Parse one JSON response body, tolerating an empty or non-JSON body. */
		async function jsonBody(response) {
			try {
				return await response.json();
			} catch {
				return null;
			}
		}
		/** Decode the percent-encoded warnings header; a bad header never fails the request. */
		function warningsOf(response) {
			try {
				const raw = response.headers.get("x-session-kit-warnings");
				if (raw === null || raw === "") return [];
				const parsed = JSON.parse(decodeURIComponent(raw));
				return Array.isArray(parsed) ? parsed.filter((line) => typeof line === "string") : [];
			} catch {
				return [];
			}
		}
		/** Read the download filename header, rejecting path separators. */
		function filenameOf(response) {
			const raw = response.headers.get("x-session-kit-filename");
			if (raw === null || raw === "") return "";
			try {
				const decoded = decodeURIComponent(raw).replace(/[\\/]+/gu, "_").trim();
				return decoded === "" ? "" : decoded;
			} catch {
				return "";
			}
		}
		/** One JSON request against this plugin's Host routes. */
		async function requestJson(path, init) {
			const headers = {
				accept: "application/json",
				...init === void 0 ? {} : init.headers ?? {}
			};
			const response = await fetch(hostUrl(path), {
				...init === void 0 ? {} : init,
				headers
			});
			const payload = await jsonBody(response);
			if (!response.ok) throw requestFailure(payload, response.status);
			if (payload !== null && typeof payload === "object" && payload.ok === false) throw requestFailure(payload, response.status);
			return payload;
		}
		/** Non-empty string or the empty string. */
		function pickString(value) {
			return typeof value === "string" ? value.trim() : "";
		}
		/** Non-negative finite number or 0. */
		function pickNumber(value) {
			return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;
		}
		/** Normalize one workspace row from `GET /session-kit/list`. */
		function normalizeWorkspace(raw) {
			const record = raw !== null && typeof raw === "object" ? raw : {};
			const workspaceId = pickString(record.workspaceId ?? record.id);
			const title = pickString(record.title ?? record.name);
			const path = pickString(record.path);
			const directories = Array.isArray(record.directories) ? [...new Set(record.directories.filter((dir) => typeof dir === "string" && dir !== ""))] : [];
			const folders = directories.length > 0 ? directories : path === "" ? [] : [path];
			return {
				workspaceId,
				title,
				path,
				defaultEnvironmentId: pickString(record.defaultEnvironmentId),
				folders,
				sessionIds: Array.isArray(record.sessionIds) ? record.sessionIds.filter((id) => typeof id === "string" && id !== "") : []
			};
		}
		/** Short stable workspace id used only when a human-readable label is ambiguous. */
		function shortWorkspaceId(workspaceId) {
			return String(workspaceId).slice(0, 8);
		}
		/** Human label for one workspace choice; append folder count and short id when needed. */
		function workspaceChoiceLabel(workspace, allWorkspaces = []) {
			const title = workspace.title !== "" ? workspace.title : workspace.path !== "" ? workspace.path : String(workspace.workspaceId);
			const base = workspace.title !== "" && workspace.path !== "" ? `${title} — ${workspace.path}` : title;
			const folderCount = Array.isArray(workspace.folders) ? workspace.folders.length : 0;
			const withFolders = folderCount > 1 ? `${base} (+${folderCount - 1})` : base;
			return allWorkspaces.some((other) => other.workspaceId !== workspace.workspaceId && other.title === workspace.title && other.path === workspace.path) ? `${withFolders} · ${shortWorkspaceId(workspace.workspaceId)}` : withFolders;
		}
		/** Normalize one session row from `GET /session-kit/list`. */
		function normalizeSession(raw) {
			const record = raw !== null && typeof raw === "object" ? raw : {};
			return {
				id: pickString(record.id ?? record.sessionId),
				title: pickString(record.title),
				cwd: pickString(record.cwd),
				workspaceId: pickString(record.workspaceId),
				workspaceTitle: pickString(record.workspaceTitle),
				running: record.running === true,
				live: record.live === true,
				archived: record.archived === true,
				legacy: record.legacy === true,
				formatStatus: pickString(record.formatStatus),
				formatVersion: pickNumber(record.formatVersion),
				storedVersion: pickNumber(record.storedVersion),
				eventCount: pickNumber(record.eventCount),
				createdAt: pickNumber(record.createdAt),
				updatedAt: pickNumber(record.updatedAt)
			};
		}
		/** Normalize the `GET /session-kit/list` payload into workspaces plus sessions. */
		function normalizeCatalog(payload) {
			const root = payload !== null && typeof payload === "object" ? payload : {};
			const data = root.data !== null && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
			const rawWorkspaces = Array.isArray(data.workspaces) ? data.workspaces : Array.isArray(root.workspaces) ? root.workspaces : [];
			const rawSessions = Array.isArray(data.sessions) ? data.sessions : Array.isArray(root.sessions) ? root.sessions : [];
			return {
				workspaces: rawWorkspaces.map(normalizeWorkspace).filter((workspace) => workspace.workspaceId !== "" || workspace.path !== ""),
				sessions: rawSessions.map(normalizeSession).filter((session) => session.id !== ""),
				sessionFormatVersion: pickNumber(data.sessionFormatVersion ?? root.sessionFormatVersion)
			};
		}
		/** Normalize the optional workspace-file restore summary of one import result. */
		function normalizeWorkspaceRestore(data) {
			const record = data !== null && typeof data === "object" ? data : {};
			let source = {};
			for (const candidate of [
				record.workspaceFiles,
				record.workspaceRestore,
				record.workspace
			]) if (candidate !== null && typeof candidate === "object" && !Array.isArray(candidate)) {
				source = candidate;
				break;
			}
			const restoredFiles = pickNumber(source.restoredFiles ?? source.restored ?? record.restoredFiles ?? record.restored);
			const restoredBytes = pickNumber(source.restoredBytes ?? source.bytes ?? record.restoredBytes);
			const rawSkipped = source.skipped ?? record.skipped;
			const skippedCountRaw = typeof source.skippedFiles === "number" ? source.skippedFiles : typeof record.skippedFiles === "number" ? record.skippedFiles : void 0;
			const skipped = (Array.isArray(rawSkipped) ? rawSkipped : []).map((entry) => {
				if (typeof entry === "string") return {
					path: entry,
					reason: ""
				};
				const item = entry !== null && typeof entry === "object" ? entry : {};
				return {
					path: pickString(item.path ?? item.relPath ?? item.name),
					reason: pickString(item.reason)
				};
			}).filter((entry) => entry.path !== "" || entry.reason !== "");
			const skippedCount = skippedCountRaw !== void 0 ? pickNumber(skippedCountRaw) : typeof rawSkipped === "number" ? pickNumber(rawSkipped) : skipped.length;
			const warnings = Array.isArray(source.warnings) ? source.warnings.filter((line) => typeof line === "string") : [];
			return {
				restoredFiles,
				restoredBytes,
				skipped,
				skippedCount: Math.max(skippedCount, skipped.length),
				warnings
			};
		}
		/** Normalize the import route payload. */
		function normalizeImportPayload(payload) {
			const root = payload !== null && typeof payload === "object" ? payload : {};
			const data = root.data !== null && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
			const sessions = (Array.isArray(data.sessions) ? data.sessions : []).map((raw) => {
				const record = raw !== null && typeof raw === "object" ? raw : {};
				return {
					sessionId: pickString(record.sessionId ?? record.id),
					title: pickString(record.title),
					eventCount: pickNumber(record.eventCount),
					mode: pickString(record.mode),
					verified: record.verified !== false,
					warnings: Array.isArray(record.warnings) ? record.warnings.filter((line) => typeof line === "string") : []
				};
			});
			const workspace = normalizeWorkspaceRestore(data);
			return {
				sessions,
				warnings: [...Array.isArray(data.warnings) ? data.warnings.filter((line) => typeof line === "string") : [], ...workspace.warnings],
				workspace
			};
		}
		/** Normalize the `POST /session-kit/import-share` payload. */
		function normalizeShareImport(payload) {
			const root = payload !== null && typeof payload === "object" ? payload : {};
			const data = root.data !== null && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
			const sessionRecord = data.session !== null && typeof data.session === "object" ? data.session : {};
			return {
				sessionId: pickString(sessionRecord.sessionId ?? sessionRecord.id ?? data.sessionId ?? root.sessionId),
				title: pickString(sessionRecord.title ?? data.title),
				eventCount: pickNumber(sessionRecord.eventCount ?? data.eventCount),
				warnings: Array.isArray(data.warnings) ? data.warnings.filter((line) => typeof line === "string") : []
			};
		}
		/** Normalize the archive/unarchive/delete route payload. */
		function normalizeManagePayload(payload, requestedIds) {
			const root = payload !== null && typeof payload === "object" ? payload : {};
			const data = root.data !== null && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
			const rawResults = Array.isArray(data.results) ? data.results : [];
			const results = rawResults.map((raw) => {
				const record = raw !== null && typeof raw === "object" ? raw : {};
				return {
					sessionId: pickString(record.sessionId ?? record.id),
					ok: record.ok !== false,
					error: pickString(record.error ?? record.message)
				};
			});
			const files = {
				moved: pickNumber(data.filesMoved ?? root.filesMoved),
				removed: pickNumber(data.filesRemoved ?? root.filesRemoved),
				skipped: pickNumber(data.filesSkipped ?? root.filesSkipped),
				bytes: pickNumber(data.filesBytes ?? root.filesBytes),
				trashPath: pickString(data.filesTrashPath ?? root.filesTrashPath),
				warnings: Array.isArray(data.fileWarnings) ? data.fileWarnings.filter((line) => typeof line === "string") : [],
				permanent: data.permanent === true || root.permanent === true || rawResults.some((raw) => raw !== null && typeof raw === "object" && raw.permanent === true)
			};
			if (files.moved === 0 && files.removed === 0 && files.skipped === 0 && files.bytes === 0) for (const raw of rawResults) {
				const perFile = (raw !== null && typeof raw === "object" ? raw : {}).files;
				if (perFile === null || typeof perFile !== "object") continue;
				files.moved += pickNumber(perFile.moved);
				files.removed += pickNumber(perFile.removed);
				files.skipped += pickNumber(perFile.skipped);
				files.bytes += pickNumber(perFile.bytes);
				if (files.trashPath === "" && typeof perFile.trashPath === "string" && perFile.trashPath !== "") files.trashPath = perFile.trashPath;
				if (Array.isArray(perFile.warnings)) {
					for (const warning of perFile.warnings) if (typeof warning === "string" && !files.warnings.includes(warning)) files.warnings.push(warning);
				}
			}
			if (results.length === 0) return {
				results: requestedIds.map((id) => ({
					sessionId: id,
					ok: true,
					error: ""
				})),
				files
			};
			return {
				results,
				files
			};
		}
		/** Normalize the `POST /session-kit/session-files` preview payload. */
		function normalizeFilePreview(payload) {
			const root = payload !== null && typeof payload === "object" ? payload : {};
			const data = root.data !== null && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
			const files = (Array.isArray(data.files) ? data.files : []).map((raw) => {
				const record = raw !== null && typeof raw === "object" ? raw : {};
				return {
					path: pickString(record.path),
					relative: pickString(record.relative),
					root: pickString(record.root),
					bytes: pickNumber(record.bytes),
					weak: record.weak === true,
					evidence: Array.isArray(record.evidence) ? record.evidence.filter((line) => typeof line === "string") : [],
					sessionIds: Array.isArray(record.sessionIds) ? record.sessionIds.filter((id) => typeof id === "string") : []
				};
			}).filter((file) => file.path !== "" || file.relative !== "");
			const skipped = (Array.isArray(data.skipped) ? data.skipped : []).map((raw) => {
				if (typeof raw === "string") return {
					path: raw,
					reason: ""
				};
				const record = raw !== null && typeof raw === "object" ? raw : {};
				return {
					path: pickString(record.path),
					reason: pickString(record.reason)
				};
			}).filter((entry) => entry.path !== "" || entry.reason !== "");
			const warnings = Array.isArray(data.warnings) ? data.warnings.filter((line) => typeof line === "string") : [];
			const totalFromServer = pickNumber(data.totalBytes);
			return {
				files,
				skipped,
				warnings,
				totalBytes: totalFromServer > 0 ? totalFromServer : files.reduce((sum, file) => sum + file.bytes, 0)
			};
		}
		/** Normalize the `POST /session-kit/session-detail` payload. */
		function normalizeSessionDetails(payload) {
			const root = payload !== null && typeof payload === "object" ? payload : {};
			const data = root.data !== null && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
			return (Array.isArray(data.sessions) ? data.sessions : Array.isArray(root.sessions) ? root.sessions : []).map((raw) => {
				const record = raw !== null && typeof raw === "object" ? raw : {};
				return {
					sessionId: pickString(record.id ?? record.sessionId),
					ok: record.ok !== false,
					error: pickString(record.error ?? record.message),
					sizeBytes: pickNumber(record.sizeBytes ?? record.size),
					formatStatus: pickString(record.formatStatus),
					legacy: record.legacy === true,
					archived: record.archived === true
				};
			}).filter((session) => session.sessionId !== "");
		}
		/** Normalize the `POST /session-kit/migrate` payload. */
		function normalizeMigratePayload(payload, requestedIds) {
			const root = payload !== null && typeof payload === "object" ? payload : {};
			const data = root.data !== null && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
			const results = (Array.isArray(data.results) ? data.results : []).map((raw) => {
				const record = raw !== null && typeof raw === "object" ? raw : {};
				return {
					sessionId: pickString(record.sessionId ?? record.id),
					ok: record.ok !== false,
					status: pickString(record.status),
					error: pickString(record.error ?? record.message)
				};
			});
			const migratedCount = pickNumber(data.migratedCount ?? root.migratedCount);
			const legacyRemainingRaw = data.legacyRemaining ?? root.legacyRemaining;
			const legacyRemaining = typeof legacyRemainingRaw === "number" && Number.isFinite(legacyRemainingRaw) && legacyRemainingRaw >= 0 ? legacyRemainingRaw : -1;
			if (results.length === 0) return {
				results: requestedIds.map((id) => ({
					sessionId: id,
					ok: true,
					status: "",
					error: ""
				})),
				migratedCount,
				legacyRemaining
			};
			return {
				results,
				migratedCount,
				legacyRemaining
			};
		}
		/** Recent-first ordering key for one session. */
		function recentKey(session) {
			return session.updatedAt > 0 ? session.updatedAt : session.createdAt;
		}
		/** Does one session match the current search needle? */
		function matchesQuery(session, needle) {
			if (needle === "") return true;
			return [
				session.title,
				session.id,
				session.cwd,
				session.workspaceTitle
			].join("\n").toLowerCase().includes(needle);
		}
		/** Does one session pass the status filter? */
		function matchesStatus(session, statusFilter) {
			if (statusFilter === "archived") return session.archived === true;
			if (statusFilter === "active") return session.archived !== true;
			return true;
		}
		/** Counts per status filter, computed over the whole catalog. */
		function statusCounts(catalog) {
			let archived = 0;
			for (const session of catalog.sessions) if (session.archived === true) archived += 1;
			return {
				all: catalog.sessions.length,
				active: catalog.sessions.length - archived,
				archived
			};
		}
		/** Allowed session sort keys (client-side; the Host returns the full catalog). */
		const SESSION_SORTS = /* @__PURE__ */ new Set([
			"recent",
			"created",
			"title",
			"path"
		]);
		const GROUP_PAGE_SIZE = 25;
		/** Compare two listed sessions for the selected sort key. */
		function compareSessions(left, right, sortBy) {
			if (sortBy === "title") {
				const delta = left.title.localeCompare(right.title);
				if (delta !== 0) return delta;
			} else if (sortBy === "path") {
				const delta = left.cwd.localeCompare(right.cwd);
				if (delta !== 0) return delta;
			} else if (sortBy === "created") {
				const delta = (right.createdAt ?? 0) - (left.createdAt ?? 0);
				if (delta !== 0) return delta;
			}
			return recentKey(right) - recentKey(left);
		}
		/** Group sessions by workspace for rendering; empty groups are dropped. */
		function buildGroups(catalog, query, statusFilter, tr, sortBy = "recent", contentMatches = /* @__PURE__ */ new Set()) {
			const needle = query.trim().toLowerCase();
			const groups = [];
			const byKey = /* @__PURE__ */ new Map();
			for (const workspace of catalog.workspaces) {
				const key = workspace.workspaceId !== "" ? workspace.workspaceId : `path:${workspace.path}`;
				if (byKey.has(key)) continue;
				const group = {
					key,
					workspaceId: workspace.workspaceId,
					title: workspace.title !== "" ? workspace.title : workspace.path !== "" ? workspace.path : tr("panel.untitledWorkspace"),
					path: workspace.path,
					folders: Array.isArray(workspace.folders) ? workspace.folders : workspace.path === "" ? [] : [workspace.path],
					sessions: []
				};
				byKey.set(key, group);
				groups.push(group);
			}
			for (const session of catalog.sessions) {
				let group = session.workspaceId !== "" ? byKey.get(session.workspaceId) : void 0;
				if (group === void 0) {
					const fallbackKey = session.workspaceId !== "" ? `id:${session.workspaceId}` : "";
					group = byKey.get(fallbackKey);
					if (group === void 0) {
						group = {
							key: fallbackKey,
							workspaceId: session.workspaceId,
							title: session.workspaceTitle !== "" ? session.workspaceTitle : session.workspaceId !== "" ? session.workspaceId : tr("panel.groupUngrouped"),
							path: "",
							folders: [],
							sessions: []
						};
						byKey.set(fallbackKey, group);
						groups.push(group);
					}
				}
				if (!matchesStatus(session, statusFilter)) continue;
				const workspaceMatches = [
					group.title,
					group.path,
					...group.folders
				].join("\n").toLowerCase().includes(needle);
				if (!matchesQuery(session, needle) && !workspaceMatches && !contentMatches.has(session.id)) continue;
				group.sessions.push(session);
			}
			return groups.filter((group) => group.sessions.length > 0).map((group) => ({
				...group,
				sessions: group.sessions.slice().sort((left, right) => compareSessions(left, right, sortBy))
			}));
		}
		/** Count selected ids that the current filter no longer shows. */
		function selectedCountOfHidden(selected, visible) {
			const shown = new Set(visible);
			let count = 0;
			for (const id of selected) if (!shown.has(id)) count += 1;
			return count;
		}
		/** Every session id currently visible after filtering. */
		function visibleIds(groups) {
			const ids = [];
			for (const group of groups) for (const session of group.sessions) ids.push(session.id);
			return ids;
		}
		/** Selected count within one group and its select-all state. */
		function groupSelection(group, selected) {
			let count = 0;
			for (const session of group.sessions) if (selected.has(session.id)) count += 1;
			return {
				total: group.sessions.length,
				count,
				all: group.sessions.length > 0 && count === group.sessions.length,
				some: count > 0 && count < group.sessions.length
			};
		}
		/** Trigger one browser download without navigating away from the app. */
		function downloadBlob(blob, filename) {
			const url = URL.createObjectURL(blob);
			const anchor = document.createElement("a");
			anchor.href = url;
			anchor.download = filename === "" ? "session-kit.zip" : filename;
			anchor.rel = "noopener";
			anchor.style.display = "none";
			document.body.appendChild(anchor);
			try {
				anchor.click();
			} finally {
				anchor.remove();
				window.setTimeout(() => URL.revokeObjectURL(url), 1e4);
			}
		}
		/** One-line, localizable description of a thrown request failure. */
		function errorMessageOf(error, tr) {
			if (error !== null && typeof error === "object") {
				const message = typeof error.message === "string" ? error.message.trim() : "";
				if (typeof error.code === "string" && error.code !== "" && message !== "") return message;
				if (typeof error.httpStatus === "number") return tr("error.http", { status: error.httpStatus });
				if (message !== "") return message;
			}
			if (error instanceof TypeError) return tr("error.network");
			return tr("error.unknown");
		}
		/** Human-readable byte count with binary units. */
		function formatBytes(value) {
			const bytes = typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;
			if (bytes < 1024) return `${Math.round(bytes)} B`;
			const units = [
				"KiB",
				"MiB",
				"GiB",
				"TiB"
			];
			let amount = bytes;
			let unit = -1;
			while (amount >= 1024 && unit < units.length - 1) {
				amount /= 1024;
				unit += 1;
			}
			return `${amount >= 100 ? Math.round(amount) : amount.toFixed(1)} ${units[unit]}`;
		}
		/** `YYYY-MM-DD HH:mm` in local time, or the raw value when unparsable. */
		function formatDateTime(value) {
			if (typeof value !== "string" || value === "") return "";
			const timestamp = Date.parse(value);
			if (!Number.isFinite(timestamp)) return value;
			const date = new Date(timestamp);
			const pad = (part) => String(part).padStart(2, "0");
			return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
		}
		/** True for an absolute POSIX, Windows drive, or UNC path. */
		function isAbsolutePath(value) {
			return typeof value === "string" && (/^\//u.test(value) || /^[A-Za-z]:[\\/]/u.test(value) || /^\\\\/u.test(value));
		}
		/** Translate one Host skip reason into the dictionary wording. */
		function trashReasonOf(reason, tr) {
			if (reason === "target-exists") return tr("panel.trashReasonTargetExists");
			if (reason === "missing") return tr("panel.trashReasonMissing");
			if (reason === "no-original-location") return tr("panel.trashReasonNoOriginal");
			if (reason === "unsafe-location") return tr("panel.trashReasonUnsafe");
			if (reason === "move-failed") return tr("panel.trashReasonMoveFailed");
			return tr("panel.trashReasonUnknown");
		}
		/** Deduplicate one notice line list and cap it so a noisy archive stays readable. */
		function capNoticeLines(lines, tr) {
			const unique = [];
			const seen = /* @__PURE__ */ new Set();
			for (const line of lines) {
				if (typeof line !== "string") continue;
				const text = line.trim();
				if (text === "" || seen.has(text)) continue;
				seen.add(text);
				unique.push(text);
			}
			if (unique.length <= 24) return unique;
			return [...unique.slice(0, 24), tr("panel.moreLines", { count: unique.length - 24 })];
		}
		/** Sidebar glyph: a short session list with check marks. Artwork is our own. */
		function SessionKitIcon({ size }) {
			const pixels = typeof size === "number" && size > 0 ? size : 16;
			return h("svg", {
				viewBox: "0 0 16 16",
				width: pixels,
				height: pixels,
				"aria-hidden": "true",
				focusable: "false",
				className: styles.svgBlock
			}, h("g", {
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.4,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}, h("rect", {
				x: 2.2,
				y: 3.2,
				width: 11.6,
				height: 9.6,
				rx: 1.6
			}), h("path", { d: "M4.6 6.4h3.2M4.6 9.6h6.8" }), h("path", { d: "M10.4 6.2l1 1 1.6-1.9" })));
		}
		/** Button style for one visual role. */
		function buttonStyle(role, disabled) {
			const base = {
				display: "inline-flex",
				alignItems: "center",
				justifyContent: "center",
				gap: 6,
				height: 32,
				padding: "0 14px",
				border: "none",
				borderRadius: T.radius,
				font: `500 13px/20px ${T.font}`,
				cursor: disabled ? "not-allowed" : "pointer",
				opacity: disabled ? .6 : 1,
				whiteSpace: "nowrap"
			};
			if (role === "primary") return {
				...base,
				background: T.brand,
				color: T.bgBase
			};
			if (role === "ghost") return {
				...base,
				background: "transparent",
				color: T.labelSecondary,
				border: `1px solid ${T.border}`
			};
			if (role === "danger") return {
				...base,
				background: T.error,
				color: T.bgBase
			};
			if (role === "dangerGhost") return {
				...base,
				background: "transparent",
				color: T.error,
				border: `1px solid ${T.border}`
			};
			return {
				...base,
				background: T.bgLayer2,
				color: T.labelPrimary,
				border: `1px solid ${T.border}`
			};
		}
		/** Compact button style for row-level actions. */
		function rowButtonStyle(role, disabled) {
			return {
				...buttonStyle(role, disabled),
				height: 26,
				padding: "0 8px",
				font: `12px/18px ${T.font}`
			};
		}
		/** Render one compact block of muted detail lines inside a dialog. */
		function linesNode(lines) {
			return h("div", { className: styles.lines }, lines.map((line, index) => h("span", {
				key: `${index}-${line.slice(0, 12)}`,
				className: styles.noticeLine
			}, line)));
		}
		/** One modal confirmation surface shared by destructive and migration actions. */
		/** Keep Tab / Shift+Tab inside an open dialog. */
		function trapDialogFocus(event, container) {
			const focusable = container.querySelectorAll("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])");
			if (focusable.length === 0) return;
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
		function confirmDialogNode(options) {
			const { tr, title, body, items, note, control, details, moreKey, danger, confirmRole, confirmLabel, busyLabel, busy, busyAction, confirmDisabled, onCancel, onConfirm } = options;
			return h("div", { className: styles.overlay }, h("div", {
				className: danger === true ? styles.dialog + " " + styles.dialogDanger : styles.dialog,
				role: "dialog",
				"aria-modal": "true",
				"aria-label": title,
				onKeyDown: (event) => {
					if (event.key === "Escape" && !busy) onCancel();
					else if (event.key === "Tab") trapDialogFocus(event, event.currentTarget);
				}
			}, h("h2", { className: danger === true ? styles.dialogTitleDanger : styles.dialogTitle }, title), h("p", { className: styles.dialogBody }, body), control === void 0 || control === null ? null : control, h("div", { className: styles.dialogList }, items.slice(0, 8).map((item, index) => h("div", {
				key: `${index}-${item.slice(0, 12)}`,
				className: styles.dialogItem
			}, item)), items.length > 8 ? h("div", {
				key: "more",
				className: styles.dialogItem
			}, tr(moreKey === void 0 ? "panel.confirmMore" : moreKey, { count: items.length - 8 })) : null), details === void 0 || details === null ? null : details, note === "" ? null : h("p", { className: styles.dialogNote }, note), h("div", { className: styles.dialogActions }, h("button", {
				type: "button",
				style: buttonStyle("secondary", busy),
				disabled: busy,
				autoFocus: true,
				onClick: onCancel
			}, tr("panel.cancel")), h("button", {
				type: "button",
				style: buttonStyle(confirmRole, busy || confirmDisabled === true),
				disabled: busy || confirmDisabled === true,
				onClick: onConfirm
			}, busyAction ? busyLabel : confirmLabel))));
		}
		/**
		* Session-management page: workspace groups, status filter and search,
		* checkboxes, archive / restore / trash-delete actions, legacy-format
		* upgrade, export mode switch, export download, and archive import.
		* @param {{t: Function, loadCatalog: Function, exportSelection: Function,
		*          exportWorkspace: Function, importSelection: Function, importShare: Function,
		*          manageSessions: Function, previewSessionFiles: Function,
		*          loadSessionDetails: Function, migrateSessions: Function, moveSessions: Function,
		*          compressSessions: Function,
		*          loadTrash: Function, restoreTrash: Function, purgeTrash: Function,
		*          checkAttachments: Function, loadWorkspaceArchives: Function,
		*          archiveWorkspace: Function, restoreWorkspace: Function,
		*          refreshSessions: Function, targetOf: Function}} props
		*   slot translator and the Host operations injected by `apply`.
		*/
		function SessionKitPanel(props) {
			const tr = translatorOf(props.t);
			const [catalog, setCatalog] = react.default.useState({
				workspaces: [],
				sessions: []
			});
			const [phase, setPhase] = react.default.useState("loading");
			const [loadError, setLoadError] = react.default.useState("");
			const [query, setQuery] = react.default.useState("");
			const [contentMatches, setContentMatches] = react.default.useState(() => /* @__PURE__ */ new Set());
			const [selected, setSelected] = react.default.useState(() => /* @__PURE__ */ new Set());
			const [mode, setMode] = react.default.useState("compact");
			const [includeAttachments, setIncludeAttachments] = react.default.useState(true);
			const [includeWorkspaceFiles, setIncludeWorkspaceFiles] = react.default.useState(true);
			const [includeSubagents, setIncludeSubagents] = react.default.useState(false);
			const [restoreWorkspaceFiles, setRestoreWorkspaceFiles] = react.default.useState(true);
			const [skipDuplicates, setSkipDuplicates] = react.default.useState(false);
			const [statusFilter, setStatusFilter] = react.default.useState("all");
			const [sortBy, setSortBy] = react.default.useState("recent");
			const [groupLimit, setGroupLimit] = react.default.useState(GROUP_PAGE_SIZE);
			const [confirmDelete, setConfirmDelete] = react.default.useState(null);
			const [confirmFiles, setConfirmFiles] = react.default.useState(null);
			const [confirmMigrate, setConfirmMigrate] = react.default.useState(null);
			const [moveRequest, setMoveRequest] = react.default.useState(null);
			const [moveTarget, setMoveTarget] = react.default.useState("");
			const [moveTargetKind, setMoveTargetKind] = react.default.useState("existing");
			const [moveNewPath, setMoveNewPath] = react.default.useState("");
			const [moveNewTitle, setMoveNewTitle] = react.default.useState("");
			const [moveUnderstood, setMoveUnderstood] = react.default.useState(false);
			const [moveMode, setMoveMode] = react.default.useState("regroup");
			const moveRegroup = moveMode === "regroup";
			const [compressRequest, setCompressRequest] = react.default.useState(null);
			const [compressMode, setCompressMode] = react.default.useState("compressed");
			const [compressUnderstood, setCompressUnderstood] = react.default.useState(false);
			const [details, setDetails] = react.default.useState({});
			const [openDetail, setOpenDetail] = react.default.useState(null);
			const [shareInput, setShareInput] = react.default.useState("");
			const [shareWorkspaceId, setShareWorkspaceId] = react.default.useState("");
			const [shareTitle, setShareTitle] = react.default.useState("");
			const [shareBusy, setShareBusy] = react.default.useState(false);
			const [shareResult, setShareResult] = react.default.useState(null);
			const [importTab, setImportTab] = react.default.useState("archive");
			const [toolsTab, setToolsTab] = react.default.useState("export");
			const [workspaceBackupIds, setWorkspaceBackupIds] = react.default.useState(() => /* @__PURE__ */ new Set());
			const [importWorkspaceId, setImportWorkspaceId] = react.default.useState("");
			const [busy, setBusy] = react.default.useState("");
			const [notice, setNotice] = react.default.useState(null);
			const [trash, setTrash] = react.default.useState({
				phase: "idle",
				operations: [],
				warnings: [],
				trashRoot: ""
			});
			const [trashBusy, setTrashBusy] = react.default.useState("");
			const [trashConfirm, setTrashConfirm] = react.default.useState(null);
			const [attachmentBusy, setAttachmentBusy] = react.default.useState(false);
			const [workspaceArchiveState, setWorkspaceArchiveState] = react.default.useState({
				phase: "idle",
				archives: [],
				warnings: [],
				archiveRoot: ""
			});
			const [workspaceArchiveBusy, setWorkspaceArchiveBusy] = react.default.useState("");
			const [workspaceArchiveTarget, setWorkspaceArchiveTarget] = react.default.useState("");
			const [workspaceArchiveConfirm, setWorkspaceArchiveConfirm] = react.default.useState(null);
			const fileInputRef = react.default.useRef(null);
			const mountedRef = react.default.useRef(true);
			react.default.useEffect(() => {
				mountedRef.current = true;
				return () => {
					mountedRef.current = false;
				};
			}, []);
			async function reload(options) {
				if (!(options !== void 0 && options.quiet === true)) {
					setPhase("loading");
					setLoadError("");
				}
				try {
					const next = await props.loadCatalog();
					if (!mountedRef.current) return;
					const alive = new Set(next.sessions.map((session) => session.id));
					setCatalog(next);
					setSelected((previous) => {
						const kept = [...previous].filter((id) => alive.has(id));
						return kept.length === previous.size ? previous : new Set(kept);
					});
					setDetails((previous) => {
						const kept = {};
						for (const [id, detail] of Object.entries(previous)) if (alive.has(id)) kept[id] = detail;
						return Object.keys(kept).length === Object.keys(previous).length ? previous : kept;
					});
					setOpenDetail((current) => current !== null && !alive.has(current) ? null : current);
					setPhase("ready");
					return next;
				} catch (error) {
					if (!mountedRef.current) return;
					setPhase("error");
					setLoadError(errorMessageOf(error, tr));
				}
			}
			async function reloadTrash() {
				setTrash((previous) => ({
					...previous,
					phase: "loading"
				}));
				try {
					const listed = await props.loadTrash();
					if (!mountedRef.current) return;
					setTrash({
						phase: "ready",
						operations: listed.operations,
						warnings: listed.warnings,
						trashRoot: listed.trashRoot
					});
				} catch (error) {
					if (!mountedRef.current) return;
					setTrash((previous) => ({
						...previous,
						phase: "error"
					}));
					setNotice({
						tone: "error",
						title: tr("panel.trashLoadFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				}
			}
			async function reloadWorkspaceArchives() {
				setWorkspaceArchiveState((previous) => ({
					...previous,
					phase: "loading"
				}));
				try {
					const listed = await props.loadWorkspaceArchives();
					if (!mountedRef.current) return;
					setWorkspaceArchiveState({
						phase: "ready",
						archives: listed.archives,
						warnings: listed.warnings,
						archiveRoot: listed.archiveRoot
					});
				} catch (error) {
					if (!mountedRef.current) return;
					setWorkspaceArchiveState((previous) => ({
						...previous,
						phase: "error",
						error: errorMessageOf(error, tr)
					}));
				}
			}
			function askArchiveWorkspace(workspaceId) {
				if (busy !== "" || workspaceArchiveBusy !== "") return;
				const workspace = catalog.workspaces.find((entry) => entry.workspaceId === workspaceId);
				if (workspace === void 0) return;
				if (refuseDangerous(workspace.sessionIds, "workspace-archive")) return;
				setWorkspaceArchiveConfirm({
					workspaceId: workspace.workspaceId,
					title: workspace.title !== "" ? workspace.title : workspace.path,
					sessionCount: workspace.sessionIds.length,
					path: workspace.path,
					folders: Array.isArray(workspace.folders) && workspace.folders.length > 0 ? workspace.folders : [workspace.path]
				});
			}
			async function runArchiveWorkspace(workspaceId) {
				if (workspaceArchiveBusy !== "" || workspaceId === "") return;
				const target = catalog.workspaces.find((entry) => entry.workspaceId === workspaceId);
				if (target !== void 0 && refuseDangerous(target.sessionIds, "workspace-archive")) return;
				setWorkspaceArchiveBusy(`archive:${workspaceId}`);
				try {
					const result = await props.archiveWorkspace(workspaceId);
					if (mountedRef.current) {
						const title = result.archive.workspace.title !== "" ? result.archive.workspace.title : result.archive.workspace.path;
						setNotice({
							tone: "success",
							title: tr("panel.workspaceArchiveDone"),
							lines: capNoticeLines([
								tr("panel.workspaceArchiveDoneLine", {
									title,
									count: result.archivedCount
								}),
								tr("panel.workspaceArchiveKept", { path: result.archive.workspace.path }),
								tr("panel.workspaceArchiveRestoreHint")
							], tr)
						});
						setWorkspaceArchiveConfirm(null);
						setWorkspaceArchiveTarget("");
					}
					await reloadWorkspaceArchives();
					await reload({ quiet: true });
					await props.refreshSessions();
				} catch (error) {
					if (mountedRef.current) setNotice({
						tone: "error",
						title: tr("panel.workspaceArchiveFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) setWorkspaceArchiveBusy("");
				}
			}
			async function runRestoreWorkspace(archive) {
				if (workspaceArchiveBusy !== "" || archive === null || typeof archive !== "object") return;
				setWorkspaceArchiveBusy(`restore:${archive.archiveId}`);
				try {
					const result = await props.restoreWorkspace(archive.archiveId);
					if (mountedRef.current) {
						const title = result.workspace.title !== "" ? result.workspace.title : result.workspace.path;
						const lines = [tr("panel.workspaceArchiveRestoreDoneLine", {
							title,
							count: result.restored.length
						})];
						if (!result.completed) {
							if (result.pendingSessionIds.length > 0) lines.push(tr("panel.workspaceArchiveRestorePartial", { count: result.pendingSessionIds.length }));
							if (Array.isArray(result.pendingResourcePaths) && result.pendingResourcePaths.length > 0) lines.push(tr("panel.workspaceArchiveRestoreResourcePartial", { count: result.pendingResourcePaths.length }));
						}
						for (const skipped of result.skipped) lines.push(tr("panel.workspaceArchiveSkipped", {
							id: pickString(skipped.id),
							message: pickString(skipped.message)
						}));
						lines.push(...result.warnings);
						setNotice({
							tone: result.completed ? "success" : "warn",
							title: tr("panel.workspaceArchiveRestoreTitle"),
							lines: capNoticeLines(lines, tr)
						});
					}
					await reloadWorkspaceArchives();
					await reload({ quiet: true });
					await props.refreshSessions();
				} catch (error) {
					if (mountedRef.current) setNotice({
						tone: "error",
						title: tr("panel.workspaceArchiveRestoreFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) setWorkspaceArchiveBusy("");
				}
			}
			async function restoreTrashOp(operation) {
				if (trashBusy !== "") return;
				setTrashBusy("restore:" + operation.operationId);
				setNotice(null);
				try {
					const result = await props.restoreTrash(operation.operationId);
					const lines = [
						tr("panel.trashRestoredCount", { count: result.restored.length }),
						...result.restored.map((entry) => tr("panel.trashRestoredLine", {
							id: pickString(entry.id),
							path: pickString(entry.path)
						})),
						...result.skipped.map((entry) => tr("panel.trashSkippedLine", {
							id: pickString(entry.id),
							reason: trashReasonOf(entry.reason, tr)
						})),
						...result.warnings
					];
					if (mountedRef.current) setNotice({
						tone: result.skipped.length === 0 ? "success" : "warn",
						title: tr("panel.trashRestoredTitle"),
						lines: capNoticeLines(lines, tr)
					});
					await reloadTrash();
					await reload({ quiet: true });
				} catch (error) {
					if (mountedRef.current) setNotice({
						tone: "error",
						title: tr("panel.trashRestoreFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) setTrashBusy("");
				}
			}
			function askTrashPurge(operations) {
				if (busy !== "" || trashBusy !== "" || operations.length === 0) return;
				setTrashConfirm({
					operationIds: operations.map((operation) => operation.operationId),
					sessionCount: operations.reduce((sum, operation) => sum + (Number.isFinite(operation.sessionCount) ? operation.sessionCount : 0), 0),
					bytes: operations.reduce((sum, operation) => sum + (Number.isFinite(operation.bytes) ? operation.bytes : 0), 0)
				});
			}
			async function confirmTrashPurgeAction() {
				const pending = trashConfirm;
				if (pending === null || trashBusy !== "") return;
				setTrashBusy("purge");
				try {
					const result = await props.purgeTrash(pending.operationIds);
					if (mountedRef.current) {
						setTrashConfirm(null);
						setNotice({
							tone: "success",
							title: tr("panel.trashPurgedTitle"),
							lines: capNoticeLines([tr("panel.trashPurgedLine", {
								count: result.removed.length,
								size: formatBytes(result.freedBytes)
							}), ...result.warnings], tr)
						});
					}
					await reloadTrash();
				} catch (error) {
					if (mountedRef.current) setNotice({
						tone: "error",
						title: tr("panel.trashPurgeFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) setTrashBusy("");
				}
			}
			async function runAttachmentReport() {
				if (attachmentBusy) return;
				setAttachmentBusy(true);
				setNotice(null);
				try {
					const report = await props.checkAttachments();
					const lines = [tr("panel.attachmentSummary", {
						scanned: report.scannedSessions,
						total: report.sessionTotal,
						refs: report.totalReferences,
						missing: report.missing.length,
						unverifiable: report.unverifiable
					})];
					if (report.missing.length === 0) lines.push(tr("panel.attachmentClean"));
					for (const item of report.missing.slice(0, 20)) {
						const kind = item.kind === "image" ? tr("panel.attachmentKindImage") : tr("panel.attachmentKindFile");
						lines.push(tr("panel.attachmentMissingLine", {
							session: pickString(item.sessionId),
							kind,
							name: pickString(item.name) || pickString(item.attachmentId) || "?"
						}));
					}
					if (report.missing.length > 20) lines.push(`…+${report.missing.length - 20}`);
					lines.push(...report.warnings);
					if (mountedRef.current) setNotice({
						tone: report.missing.length === 0 ? "success" : "warn",
						title: tr("panel.attachmentDone"),
						lines: capNoticeLines(lines, tr)
					});
				} catch (error) {
					if (mountedRef.current) setNotice({
						tone: "error",
						title: tr("panel.attachmentDone"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) setAttachmentBusy(false);
				}
			}
			react.default.useEffect(() => {
				setGroupLimit(GROUP_PAGE_SIZE);
			}, [
				query,
				statusFilter,
				sortBy
			]);
			react.default.useEffect(() => {
				const needle = query.trim();
				if (needle === "" || typeof props.searchSessions !== "function") {
					setContentMatches(/* @__PURE__ */ new Set());
					return;
				}
				const controller = new AbortController();
				const timer = window.setTimeout(async () => {
					try {
						const result = await props.searchSessions(needle, controller.signal);
						if (controller.signal.aborted) return;
						const items = result !== null && result !== void 0 && result.ok === true && Array.isArray(result.value?.items) ? result.value.items : [];
						setContentMatches(new Set(items.map((item) => item?.sessionId).filter((id) => typeof id === "string")));
					} catch {
						if (!controller.signal.aborted) setContentMatches(/* @__PURE__ */ new Set());
					}
				}, 250);
				return () => {
					window.clearTimeout(timer);
					controller.abort();
				};
			}, [query]);
			react.default.useEffect(() => {
				reloadTrash();
				reloadWorkspaceArchives();
				reload();
			}, []);
			const groups = react.default.useMemo(() => buildGroups(catalog, query, statusFilter, tr, sortBy, contentMatches), [
				catalog,
				query,
				statusFilter,
				sortBy,
				props.t,
				contentMatches
			]);
			const allVisible = react.default.useMemo(() => visibleIds(groups), [groups]);
			const counts = react.default.useMemo(() => statusCounts(catalog), [catalog]);
			const legacyCount = react.default.useMemo(() => catalog.sessions.filter((session) => session.legacy === true).length, [catalog]);
			const total = catalog.sessions.length;
			const matchedCount = allVisible.length;
			const shownGroups = react.default.useMemo(() => groups.map((group) => ({
				...group,
				shown: group.sessions.slice(0, groupLimit)
			})), [groups, groupLimit]);
			const shownCount = shownGroups.reduce((sum, group) => sum + group.shown.length, 0);
			const truncated = shownCount < matchedCount;
			const hiddenSelected = selectedCountOfHidden(selected, allVisible);
			const selectedCount = selected.size;
			const archiveBlock = dangerMessages(selectedForAction("archive"), "archive");
			const deleteBlock = dangerMessages(selectedForAction("delete"), "delete");
			const moveBlock = dangerMessages(selectedForAction("move"), "move");
			const compressBlock = dangerMessages(selectedForAction("compress"), "compress");
			const guardMessages = [.../* @__PURE__ */ new Set([
				...archiveBlock,
				...deleteBlock,
				...moveBlock,
				...compressBlock
			])];
			const BATCH_LIMIT = 500;
			const MIGRATE_LIMIT = 100;
			const MOVE_LIMIT = 100;
			const COMPRESS_LIMIT = 100;
			/** Load one session's storage detail and derived files on demand and cache them. */
			async function loadSessionDetail(sessionId) {
				const cached = details[sessionId];
				if (cached !== void 0 && (cached.phase === "loading" || cached.phase === "ready")) return;
				setDetails((previous) => ({
					...previous,
					[sessionId]: { phase: "loading" }
				}));
				try {
					const [sessionsResult, previewResult] = await Promise.allSettled([props.loadSessionDetails([sessionId]), props.previewSessionFiles([sessionId])]);
					if (!mountedRef.current) return;
					if (sessionsResult.status !== "fulfilled") throw sessionsResult.reason;
					const found = sessionsResult.value.find((entry) => entry.sessionId === sessionId);
					const filePreview = previewResult.status === "fulfilled" ? previewResult.value : void 0;
					const filePreviewError = previewResult.status === "fulfilled" ? "" : errorMessageOf(previewResult.reason, tr);
					setDetails((previous) => ({
						...previous,
						[sessionId]: found === void 0 ? {
							phase: "error",
							error: tr("panel.unknownSessionGroup")
						} : found.ok === false ? {
							phase: "error",
							error: found.error === "" ? tr("panel.unknownSessionGroup") : found.error
						} : {
							phase: "ready",
							...found,
							...filePreview === void 0 ? {} : { filePreview },
							filePreviewError
						}
					}));
				} catch (error) {
					if (!mountedRef.current) return;
					setDetails((previous) => ({
						...previous,
						[sessionId]: {
							phase: "error",
							error: errorMessageOf(error, tr)
						}
					}));
				}
			}
			/** Toggle the expanded detail block for one row. */
			function toggleSessionDetail(sessionId) {
				setOpenDetail((current) => current === sessionId ? null : sessionId);
				loadSessionDetail(sessionId);
			}
			/** Refresh cached details for sessions that survived an action. */
			async function refreshDetailsFor(sessionIds) {
				if (sessionIds.length === 0) return;
				try {
					const sessions = await props.loadSessionDetails(sessionIds);
					if (!mountedRef.current) return;
					setDetails((previous) => {
						const next = { ...previous };
						for (const session of sessions) if (session.ok !== false) next[session.sessionId] = {
							phase: "ready",
							...session
						};
						return next;
					});
				} catch {}
			}
			function toggleSession(id) {
				setSelected((previous) => {
					const next = new Set(previous);
					if (next.has(id)) next.delete(id);
					else next.add(id);
					return next;
				});
			}
			function setMany(ids, on) {
				setSelected((previous) => {
					const next = new Set(previous);
					for (const id of ids) if (on) next.add(id);
					else next.delete(id);
					return next;
				});
			}
			async function runExport() {
				if (busy !== "") return;
				const ids = [...selected];
				if (ids.length === 0) {
					setNotice({
						tone: "error",
						title: tr("panel.exportFailed"),
						lines: [tr("panel.noSelection")]
					});
					return;
				}
				setBusy("export");
				setNotice(null);
				try {
					const result = await props.exportSelection({
						sessionIds: ids,
						mode,
						includeAttachments,
						includeWorkspaceFiles,
						includeSubagents
					});
					downloadBlob(result.blob, result.filename);
					setNotice({
						tone: "success",
						title: tr("panel.exportDone", { count: ids.length }),
						lines: capNoticeLines(result.warnings, tr)
					});
				} catch (error) {
					setNotice({
						tone: "error",
						title: tr("panel.exportFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) setBusy("");
				}
			}
			async function runWorkspaceBackup() {
				if (busy !== "") return;
				const workspaceIds = [...workspaceBackupIds];
				if (workspaceIds.length === 0) {
					setNotice({
						tone: "error",
						title: tr("panel.workspaceBackupFailed"),
						lines: [tr("panel.workspaceBackupNoTarget")]
					});
					return;
				}
				setBusy("workspace-backup");
				setNotice(null);
				const saved = [];
				const failed = [];
				try {
					for (const workspaceId of workspaceIds) {
						const workspace = catalog.workspaces.find((entry) => entry.workspaceId === workspaceId);
						const label = workspace !== void 0 && workspace.title !== "" ? workspace.title : workspaceId;
						try {
							const result = await props.exportWorkspace({
								workspaceId,
								mode: "full",
								includeAttachments
							});
							downloadBlob(result.blob, result.filename);
							saved.push({
								label,
								filename: result.filename,
								warnings: result.warnings
							});
						} catch (error) {
							failed.push({
								label,
								message: errorMessageOf(error, tr)
							});
						}
						if (!mountedRef.current) return;
					}
					const lines = [];
					for (const entry of saved) {
						lines.push(tr("panel.workspaceBackupSaved", { filename: entry.filename }));
						for (const warning of entry.warnings) lines.push(warning);
					}
					for (const entry of failed) lines.push(tr("panel.workspaceBackupFailedLine", {
						workspace: entry.label,
						message: entry.message
					}));
					setNotice({
						tone: failed.length > 0 ? "warn" : "success",
						title: failed.length > 0 ? tr("panel.workspaceBackupPartial", {
							done: saved.length,
							failed: failed.length
						}) : tr("panel.workspaceBackupDone"),
						lines: capNoticeLines(lines, tr)
					});
				} finally {
					if (mountedRef.current) setBusy("");
				}
			}
			async function runImport(file) {
				if (busy !== "" || file === void 0 || file === null) return;
				if (file.size === 0) {
					setNotice({
						tone: "error",
						title: tr("panel.importFailed"),
						lines: [tr("error.empty")]
					});
					return;
				}
				setBusy("import");
				setNotice(null);
				try {
					const target = props.targetOf();
					const selectedWorkspace = importWorkspaceId === "" ? void 0 : catalog.workspaces.find((workspace) => workspace.workspaceId === importWorkspaceId);
					const hints = {
						filename: typeof file.name === "string" ? file.name : "session-kit.zip",
						restoreWorkspaceFiles,
						skipDuplicates,
						...importWorkspaceId !== "" ? {
							workspaceId: importWorkspaceId,
							...selectedWorkspace !== void 0 && selectedWorkspace.path !== "" ? { cwd: selectedWorkspace.path } : {}
						} : target
					};
					const result = await props.importSelection(file, hints);
					await props.refreshSessions();
					const next = await props.loadCatalog();
					if (mountedRef.current) {
						setCatalog(next);
						setPhase("ready");
					}
					const ids = result.sessions.map((session) => session.sessionId).filter((id) => id !== "");
					const lines = [];
					if (ids.length > 0) lines.push(tr("panel.importSessionIds", { ids: ids.join(", ") }));
					const workspace = result.workspace !== void 0 && result.workspace !== null ? result.workspace : {
						restoredFiles: 0,
						restoredBytes: 0,
						skipped: [],
						skippedCount: 0,
						warnings: []
					};
					if (workspace.restoredFiles > 0) lines.push(tr("panel.workspaceRestored", {
						count: workspace.restoredFiles,
						size: formatBytes(workspace.restoredBytes)
					}));
					if (workspace.skippedCount > 0) {
						lines.push(tr("panel.workspaceSkipped", { count: workspace.skippedCount }));
						for (const detail of workspace.skipped.slice(0, 8)) lines.push(tr("panel.workspaceSkipLine", {
							path: detail.path === "" ? tr("panel.unknownPath") : detail.path,
							reason: detail.reason === "" ? tr("panel.unknownReason") : detail.reason
						}));
					}
					for (const warning of result.warnings) lines.push(warning);
					for (const session of result.sessions) for (const warning of session.warnings) lines.push(warning);
					if (result.sessions.some((session) => session.verified === false)) lines.push(tr("panel.importUnverified"));
					lines.push(tr("panel.openHint"));
					setNotice({
						tone: "success",
						title: tr("panel.importDone", { count: ids.length }),
						lines: capNoticeLines(lines, tr)
					});
					const alive = new Set(next.sessions.map((session) => session.id));
					setSelected((previous) => new Set([...previous].filter((id) => alive.has(id))));
				} catch (error) {
					setNotice({
						tone: "error",
						title: tr("panel.importFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) setBusy("");
				}
			}
			function pickFile() {
				if (busy !== "") return;
				const input = fileInputRef.current;
				if (input !== null && input !== void 0 && typeof input.click === "function") input.click();
			}
			function onFileChange(event) {
				const file = event.target.files !== null && event.target.files.length > 0 ? event.target.files[0] : void 0;
				event.target.value = "";
				if (file !== void 0) runImport(file);
			}
			/** Import one DeepSeek share link/id as a new session. */
			async function runShareImport() {
				if (shareBusy) return;
				const input = shareInput.trim();
				if (input === "") {
					setShareResult({
						phase: "error",
						error: tr("panel.shareEmptyInput")
					});
					return;
				}
				setShareBusy(true);
				setShareResult({ phase: "busy" });
				try {
					const options = {};
					if (shareWorkspaceId !== "") options.workspaceId = shareWorkspaceId;
					else {
						const target = props.targetOf();
						if (target !== null && typeof target === "object" && typeof target.cwd === "string" && target.cwd !== "") options.cwd = target.cwd;
					}
					const title = shareTitle.trim();
					if (title !== "") options.title = title;
					const result = await props.importShare(input, options);
					await props.refreshSessions();
					const next = await props.loadCatalog();
					if (!mountedRef.current) return;
					setCatalog(next);
					setShareResult({
						phase: "success",
						...result
					});
				} catch (error) {
					if (!mountedRef.current) return;
					setShareResult({
						phase: "error",
						error: errorMessageOf(error, tr)
					});
				} finally {
					if (mountedRef.current) setShareBusy(false);
				}
			}
			/** Open the delete confirmation for the given session ids. */
			function requestDeleteConfirm(sessionIds) {
				if (refuseDangerous(sessionIds, "delete")) return;
				const byId = new Map(catalog.sessions.map((session) => [session.id, session]));
				const titles = sessionIds.map((id) => {
					const session = byId.get(id);
					return session !== void 0 && session.title !== "" ? session.title : id;
				});
				setConfirmDelete({
					sessionIds: [...sessionIds],
					titles,
					removeFiles: false,
					permanent: false,
					preview: null,
					previewLoading: false,
					previewError: "",
					selectedFiles: /* @__PURE__ */ new Set()
				});
			}
			/** Load the derived file preview after the delete dialog's checkbox is checked. */
			async function toggleDeleteRemoveFiles(checked) {
				if (confirmDelete === null) return;
				const sessionIds = confirmDelete.sessionIds;
				if (!checked) {
					setConfirmDelete({
						...confirmDelete,
						removeFiles: false,
						preview: null,
						previewLoading: false,
						previewError: "",
						selectedFiles: /* @__PURE__ */ new Set()
					});
					return;
				}
				setConfirmDelete({
					...confirmDelete,
					removeFiles: true,
					preview: null,
					previewLoading: true,
					previewError: "",
					selectedFiles: /* @__PURE__ */ new Set()
				});
				try {
					const preview = await props.previewSessionFiles(sessionIds);
					if (!mountedRef.current) return;
					setConfirmDelete((current) => {
						if (current === null || current.removeFiles !== true || current.sessionIds.join("\0") !== sessionIds.join("\0")) return current;
						const selectedFiles = new Set(preview.files.filter((file) => file.weak !== true).map((file) => file.path));
						return {
							...current,
							preview,
							previewLoading: false,
							previewError: "",
							selectedFiles
						};
					});
				} catch (error) {
					if (!mountedRef.current) return;
					setConfirmDelete((current) => current === null || current.removeFiles !== true ? current : {
						...current,
						previewLoading: false,
						previewError: errorMessageOf(error, tr)
					});
				}
			}
			/** Toggle the permanent-delete option (off by default). */
			function toggleDeletePermanent(checked) {
				setConfirmDelete((current) => current === null ? current : {
					...current,
					permanent: checked
				});
			}
			/** Files of the open delete dialog grouped by the first session that referenced them. */
			function deleteFileGroups(state) {
				if (state.preview === null) return [];
				const byKey = /* @__PURE__ */ new Map();
				const titles = new Map(catalog.sessions.map((session) => [session.id, session.title !== "" ? session.title : session.id]));
				for (const file of state.preview.files) {
					const sessionId = file.sessionIds.length > 0 ? file.sessionIds[0] : "";
					const key = sessionId === "" ? "__unknown__" : sessionId;
					let group = byKey.get(key);
					if (group === void 0) {
						group = {
							key,
							sessionId,
							title: sessionId === "" ? tr("panel.unknownSessionGroup") : titles.get(sessionId) ?? sessionId,
							files: []
						};
						byKey.set(key, group);
					}
					group.files.push(file);
				}
				return [...byKey.values()];
			}
			function selectedFileObjects(state) {
				if (state.preview === null) return [];
				return state.preview.files.filter((file) => state.selectedFiles.has(file.path));
			}
			function fileSelectionTotals(state) {
				const files = selectedFileObjects(state);
				return {
					count: files.length,
					bytes: files.reduce((sum, file) => sum + file.bytes, 0)
				};
			}
			function toggleFileSelection(path) {
				setConfirmDelete((current) => {
					if (current === null) return current;
					const next = new Set(current.selectedFiles);
					if (next.has(path)) next.delete(path);
					else next.add(path);
					return {
						...current,
						selectedFiles: next
					};
				});
			}
			function setGroupFileSelection(group, on) {
				setConfirmDelete((current) => {
					if (current === null) return current;
					const next = new Set(current.selectedFiles);
					for (const file of group.files) if (on) next.add(file.path);
					else next.delete(file.path);
					return {
						...current,
						selectedFiles: next
					};
				});
			}
			/** Interactive per-session file selection shown under the delete dialog. */
			function deleteFileSelectionNode(state) {
				const lines = [tr("panel.fileSelectionExperimental")];
				if (state.previewLoading === true) lines.push(tr("panel.filesPreviewLoading"));
				if (state.previewError !== "") lines.push(tr("panel.filesPreviewFailed", { reason: state.previewError }));
				if (state.preview !== null) {
					const totals = fileSelectionTotals(state);
					lines.push(tr("panel.filesSelectedSummary", {
						count: totals.count,
						size: formatBytes(totals.bytes)
					}));
					if (state.preview.files.length === 0) lines.push(tr("panel.filesPreviewEmpty"));
					if (state.preview.files.length > 0 && state.selectedFiles.size === 0) lines.push(tr("panel.noFileSelected"));
					for (const warning of state.preview.warnings) lines.push(warning);
					if (state.preview.skipped.length > 0) lines.push(tr("panel.filesPreviewSkipped", { count: state.preview.skipped.length }));
				}
				lines.push(tr("panel.filesRiskBestEffort"), tr("panel.filesRiskShared"), tr("panel.filesRiskTrash"));
				const groups = deleteFileGroups(state);
				return h("div", { className: styles.fileSelection }, linesNode(lines), state.preview === null || groups.length === 0 ? null : groups.map((group) => h("div", {
					key: group.key,
					className: styles.fileGroup
				}, h("div", { className: styles.fileGroupHeader }, h("span", { className: styles.fileGroupTitle }, tr("panel.fileGroupTitle", {
					title: group.title,
					count: group.files.length
				})), h("button", {
					type: "button",
					style: {
						...buttonStyle("ghost", false),
						height: 24,
						padding: "0 8px",
						font: `12px/18px ${T.font}`
					},
					onClick: () => setGroupFileSelection(group, true)
				}, tr("panel.filesSelectAll")), h("button", {
					type: "button",
					style: {
						...buttonStyle("ghost", false),
						height: 24,
						padding: "0 8px",
						font: `12px/18px ${T.font}`
					},
					onClick: () => setGroupFileSelection(group, false)
				}, tr("panel.filesClear"))), group.files.map((file) => h("label", {
					key: file.path,
					className: styles.fileOption
				}, h("input", {
					type: "checkbox",
					checked: state.selectedFiles.has(file.path),
					onChange: () => toggleFileSelection(file.path)
				}), h("span", { className: styles.fileDetails }, h("span", { className: styles.filePath }, tr("panel.filesItem", {
					path: file.relative !== "" ? file.relative : file.path,
					size: formatBytes(file.bytes)
				})), file.weak ? h("span", { className: styles.fileWeak }, tr("panel.fileWeakHint")) : null, file.evidence.length > 0 ? h("span", { className: styles.fileEvidence }, tr("panel.fileEvidence", { evidence: file.evidence.join(", ").slice(0, 140) })) : null))))));
			}
			/** Everything the delete dialog shows below its controls. */
			function deleteDialogDetails(state) {
				const parts = [];
				if (state.permanent === true) parts.push(h("p", { className: styles.permanentRisk }, tr("panel.permanentRisk")));
				if (state.removeFiles === true) parts.push(deleteFileSelectionNode(state));
				if (parts.length === 0) return null;
				return h("div", { className: styles.dialogParts }, ...parts);
			}
			/** First delete confirm: delete directly, or open the files/permanent second dialog. */
			function handleDeleteConfirm() {
				if (confirmDelete === null || busy !== "") return;
				const state = confirmDelete;
				if (state.removeFiles === true) {
					if (state.previewLoading === true || state.preview === null) return;
					if (state.preview.files.length === 0 && state.permanent !== true) {
						setConfirmDelete(null);
						runAction("delete", state.sessionIds);
						return;
					}
					if (state.preview.files.length > 0 && state.selectedFiles.size === 0) return;
				}
				if (state.permanent !== true && state.removeFiles !== true) {
					runAction("delete", state.sessionIds);
					return;
				}
				const selected = state.removeFiles === true && state.preview !== null ? state.preview.files.filter((file) => state.selectedFiles.has(file.path)) : [];
				setConfirmDelete(null);
				setConfirmFiles({
					sessionIds: state.sessionIds,
					titles: state.titles,
					files: selected,
					skipped: state.preview === null ? [] : state.preview.skipped,
					warnings: state.preview === null ? [] : state.preview.warnings,
					totalBytes: selected.reduce((sum, file) => sum + file.bytes, 0),
					removeFiles: state.removeFiles === true && selected.length > 0,
					permanent: state.permanent === true
				});
			}
			/** Selected ids that the given management action can apply to. */
			function selectedForAction(action) {
				const byId = new Map(catalog.sessions.map((session) => [session.id, session]));
				return [...selected].filter((id) => {
					const session = byId.get(id);
					if (session === void 0) return false;
					if (action === "archive") return session.archived !== true;
					if (action === "unarchive") return session.archived === true;
					return true;
				});
			}
			/** Localized reasons why the given sessions must not enter a dangerous action. */
			function dangerMessages(sessionIds, action) {
				const byId = new Map(catalog.sessions.map((session) => [session.id, session]));
				const sessions = sessionIds.map((id) => byId.get(id)).filter((session) => session !== void 0);
				const legacyKey = action === "compress" ? "panel.guardLegacyCompress" : "panel.guardLegacyMove";
				return dangerBlocks(sessions, action).map((block) => tr(block.reason === "active" ? "panel.guardActive" : legacyKey, { count: block.count }));
			}
			/** Show a warning and return true when the action must be blocked. */
			function refuseDangerous(sessionIds, action) {
				const messages = dangerMessages(sessionIds, action);
				if (messages.length === 0) return false;
				setNotice({
					tone: "warn",
					title: tr("panel.guardTitle"),
					lines: messages
				});
				return true;
			}
			/** Run one archive/unarchive/delete batch, refresh the list, report failures. */
			async function runAction(action, sessionIds, options) {
				if (busy !== "") return;
				if (sessionIds.length === 0) return;
				if ((action === "archive" || action === "delete") && refuseDangerous(sessionIds, action)) return;
				if (sessionIds.length > BATCH_LIMIT) {
					setNotice({
						tone: "error",
						title: tr("panel.actionFailed"),
						lines: [tr("panel.tooManySelected", { max: BATCH_LIMIT })]
					});
					return;
				}
				const removeFiles = action === "delete" && options !== void 0 && options !== null && options.removeFiles === true;
				const permanent = action === "delete" && options !== void 0 && options !== null && options.permanent === true;
				const selectedFiles = options !== void 0 && options !== null && Array.isArray(options.selectedFiles) ? options.selectedFiles.filter((path) => typeof path === "string") : [];
				setBusy(action);
				setNotice(null);
				try {
					const result = await props.manageSessions(action, sessionIds, {
						removeFiles,
						selectedFiles,
						permanent
					});
					const succeeded = result.results.filter((entry) => entry.ok).length;
					const failed = result.results.filter((entry) => !entry.ok);
					const files = result.files !== void 0 && result.files !== null ? result.files : {
						moved: 0,
						removed: 0,
						skipped: 0,
						bytes: 0,
						trashPath: "",
						warnings: [],
						permanent
					};
					const fileLines = [];
					if (removeFiles) {
						if (permanent) fileLines.push(tr("panel.filesRemoved", {
							count: files.removed,
							size: formatBytes(files.bytes)
						}));
						else fileLines.push(tr("panel.filesMoved", {
							count: files.moved,
							size: formatBytes(files.bytes)
						}));
						if (files.skipped > 0) fileLines.push(tr("panel.filesSkipped", { count: files.skipped }));
						if (!permanent && files.trashPath !== "") fileLines.push(tr("panel.filesTrashPath", { path: files.trashPath }));
						for (const warning of files.warnings) fileLines.push(warning);
					}
					if (permanent) fileLines.push(tr("panel.permanentNotice"));
					const next = await reload({ quiet: true });
					await props.refreshSessions();
					const aliveIds = next === void 0 ? [] : sessionIds.filter((id) => next.sessions.some((session) => session.id === id));
					if (aliveIds.length > 0) refreshDetailsFor(aliveIds);
					if (failed.length === 0) {
						const title = permanent ? tr("panel.permanentDone", { count: succeeded === 0 ? sessionIds.length : succeeded }) : tr(action === "archive" ? "panel.archiveDone" : action === "unarchive" ? "panel.unarchiveDone" : "panel.deleteDone", { count: succeeded === 0 ? sessionIds.length : succeeded });
						setNotice({
							tone: "success",
							title,
							lines: capNoticeLines(fileLines, tr)
						});
					} else {
						const lines = failed.map((failure) => tr("panel.actionFailureLine", {
							id: failure.sessionId === "" ? tr("panel.unknownPath") : failure.sessionId,
							reason: failure.error === "" ? tr("panel.actionUnknownReason") : failure.error
						}));
						setNotice({
							tone: "warn",
							title: tr("panel.actionPartialFailed", { count: failed.length }),
							lines: capNoticeLines([...lines, ...fileLines], tr)
						});
					}
				} catch (error) {
					setNotice({
						tone: "error",
						title: tr("panel.actionFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) {
						setBusy("");
						setConfirmDelete(null);
						setConfirmFiles(null);
					}
				}
			}
			function batchArchive() {
				const ids = selectedForAction("archive");
				if (ids.length === 0) {
					setNotice({
						tone: "warn",
						title: tr("panel.archiveSelected"),
						lines: [tr("panel.noArchivable")]
					});
					return;
				}
				runAction("archive", ids);
			}
			function batchUnarchive() {
				const ids = selectedForAction("unarchive");
				if (ids.length === 0) {
					setNotice({
						tone: "warn",
						title: tr("panel.unarchiveSelected"),
						lines: [tr("panel.noUnarchivable")]
					});
					return;
				}
				runAction("unarchive", ids);
			}
			function batchDelete() {
				const ids = selectedForAction("delete");
				if (ids.length === 0) {
					setNotice({
						tone: "error",
						title: tr("panel.actionFailed"),
						lines: [tr("panel.noSelection")]
					});
					return;
				}
				requestDeleteConfirm(ids);
			}
			/** Open the format-migration confirmation for the given legacy session ids. */
			function requestMigrateConfirm(sessionIds) {
				if (sessionIds.length === 0) {
					setNotice({
						tone: "warn",
						title: tr("panel.upgradeLegacy"),
						lines: [tr("panel.migrateNoTarget")]
					});
					return;
				}
				if (sessionIds.length > MIGRATE_LIMIT) {
					setNotice({
						tone: "error",
						title: tr("panel.migrateFailed"),
						lines: [tr("panel.tooManyMigrate", { max: MIGRATE_LIMIT })]
					});
					return;
				}
				const byId = new Map(catalog.sessions.map((session) => [session.id, session]));
				const items = sessionIds.map((id) => {
					const session = byId.get(id);
					const title = session !== void 0 && session.title !== "" ? session.title : id;
					const version = session !== void 0 && session.storedVersion > 0 ? String(session.storedVersion) : "";
					return version === "" ? tr("panel.migrateItemPlain", { title }) : tr("panel.migrateItem", {
						title,
						version
					});
				});
				setConfirmMigrate({
					sessionIds: [...sessionIds],
					items
				});
			}
			/** Upgrade legacy sessions, refresh the list, and report per-id results. */
			async function runMigrate(sessionIds) {
				if (busy !== "") return;
				if (sessionIds.length === 0) return;
				setBusy("migrate");
				setNotice(null);
				try {
					const result = await props.migrateSessions(sessionIds);
					const succeeded = result.results.filter((entry) => entry.ok);
					const failed = result.results.filter((entry) => !entry.ok);
					const alreadyCurrent = succeeded.filter((entry) => entry.status === "current");
					const migrated = succeeded.filter((entry) => entry.status !== "current");
					const next = await reload({ quiet: true });
					await props.refreshSessions();
					const aliveIds = next === void 0 ? [] : sessionIds.filter((id) => next.sessions.some((session) => session.id === id));
					if (aliveIds.length > 0) refreshDetailsFor(aliveIds);
					const lines = [];
					for (const failure of failed) lines.push(tr("panel.migrateFailureLine", {
						id: failure.sessionId === "" ? tr("panel.unknownPath") : failure.sessionId,
						reason: failure.error === "" ? tr("panel.actionUnknownReason") : failure.error
					}));
					for (const success of migrated) lines.push(tr("panel.migrateSuccessLine", { id: success.sessionId }));
					for (const current of alreadyCurrent) lines.push(tr("panel.migrateCurrentLine", { id: current.sessionId }));
					if (result.legacyRemaining >= 0) lines.push(tr("panel.legacyRemaining", { count: result.legacyRemaining }));
					const migratedCount = result.migratedCount > 0 ? result.migratedCount : migrated.length;
					setNotice({
						tone: failed.length > 0 ? "warn" : "success",
						title: failed.length > 0 ? tr("panel.migratePartialFailed", { count: failed.length }) : migrated.length === 0 && alreadyCurrent.length > 0 ? tr("panel.migrateAlreadyCurrent", { count: alreadyCurrent.length }) : tr("panel.migrateDone", { count: migratedCount }),
						lines: capNoticeLines(lines, tr)
					});
				} catch (error) {
					setNotice({
						tone: "error",
						title: tr("panel.migrateFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) {
						setBusy("");
						setConfirmMigrate(null);
					}
				}
			}
			function batchMigrate() {
				const ids = catalog.sessions.filter((session) => session.legacy === true).map((session) => session.id);
				if (ids.length === 0) {
					setNotice({
						tone: "warn",
						title: tr("panel.upgradeLegacy"),
						lines: [tr("panel.migrateNoTarget")]
					});
					return;
				}
				requestMigrateConfirm(ids);
			}
			/** Open the workspace-move dialog for the currently selected sessions. */
			/** Open the two-stage move flow at its configuration stage. */
			function requestMoveConfirm() {
				const sessionIds = selectedForAction("move");
				if (sessionIds.length === 0) {
					setNotice({
						tone: "error",
						title: tr("panel.actionFailed"),
						lines: [tr("panel.noSelection")]
					});
					return;
				}
				if (sessionIds.length > MOVE_LIMIT) {
					setNotice({
						tone: "error",
						title: tr("panel.moveFailed"),
						lines: [tr("panel.tooManyMove", { max: MOVE_LIMIT })]
					});
					return;
				}
				if (refuseDangerous(sessionIds, "move")) return;
				const moveWorkspaces = catalog.workspaces.filter((workspace) => workspace.workspaceId !== "");
				const byId = new Map(catalog.sessions.map((session) => [session.id, session]));
				const items = sessionIds.map((id) => {
					const session = byId.get(id);
					return session !== void 0 && session.title !== "" ? session.title : id;
				});
				const sessionWorkspaceIds = new Set(sessionIds.map((id) => byId.get(id)?.workspaceId).filter((id) => typeof id === "string" && id !== ""));
				const preferredMoveWorkspace = moveWorkspaces.find((workspace) => !sessionWorkspaceIds.has(workspace.workspaceId)) ?? moveWorkspaces[0];
				setMoveTargetKind(preferredMoveWorkspace === void 0 ? "new" : "existing");
				setMoveTarget(preferredMoveWorkspace?.workspaceId ?? "");
				setMoveNewPath("");
				setMoveNewTitle("");
				setMoveUnderstood(false);
				setMoveMode(moveWorkspaces.length > 0 ? "regroup" : "copy");
				setMoveRequest({
					stage: "configure",
					sessionIds: [...sessionIds],
					items
				});
			}
			/** Open the two-stage compress flow at its configuration stage. */
			function requestCompressConfirm() {
				const sessionIds = selectedForAction("compress");
				if (sessionIds.length === 0) {
					setNotice({
						tone: "error",
						title: tr("panel.compressFailed"),
						lines: [tr("panel.noSelection")]
					});
					return;
				}
				if (sessionIds.length > COMPRESS_LIMIT) {
					setNotice({
						tone: "error",
						title: tr("panel.compressFailed"),
						lines: [tr("panel.tooManyCompress", { max: COMPRESS_LIMIT })]
					});
					return;
				}
				if (refuseDangerous(sessionIds, "compress")) return;
				const byId = new Map(catalog.sessions.map((session) => [session.id, session]));
				const items = sessionIds.map((id) => {
					const session = byId.get(id);
					return session !== void 0 && session.title !== "" ? session.title : id;
				});
				setCompressMode("compressed");
				setCompressUnderstood(false);
				setCompressRequest({
					stage: "configure",
					sessionIds: [...sessionIds],
					items
				});
			}
			/** Localized reason for one skipped move or compress entry. */
			function skipReasonText(reason) {
				return tr({
					active: "panel.moveReasonActive",
					subagent: "panel.moveReasonSubagent",
					"format-version": "panel.moveReasonFormat",
					"read-failed": "panel.moveReasonRead",
					"write-failed": "panel.moveReasonWrite",
					"verify-failed": "panel.moveReasonVerify"
				}[reason] ?? "panel.moveReasonUnknown");
			}
			/** Copy the selected sessions into a workspace, then refresh the catalog. */
			async function runMove(sessionIds, target) {
				if (busy !== "") return;
				if (target === null || typeof target !== "object") return;
				if (target.kind === "new") {
					if (!isAbsolutePath(target.path)) return;
				} else if (target.workspaceId === "") return;
				if (refuseDangerous(sessionIds, "move")) return;
				setBusy("move");
				setNotice(null);
				try {
					const result = await props.moveSessions(target, sessionIds);
					const moved = Array.isArray(result.moved) ? result.moved : [];
					const skipped = Array.isArray(result.skipped) ? result.skipped : [];
					await reload({ quiet: true });
					await props.refreshSessions();
					setSelected(/* @__PURE__ */ new Set());
					const lines = [];
					for (const entry of moved) {
						if (entry.regrouped === true) {
							lines.push(tr(entry.unchanged === true ? "panel.moveRegroupedUnchanged" : "panel.moveRegrouped", { id: String(entry.sessionId ?? "") }));
							continue;
						}
						lines.push(tr(entry.sourceTrashed === true ? "panel.moveSourceTrashed" : "panel.moveSourceKept", {
							source: String(entry.sourceId ?? ""),
							target: String(entry.sessionId ?? "")
						}));
					}
					for (const entry of skipped) lines.push(tr("panel.moveSkipLine", {
						id: String(entry.id ?? ""),
						reason: skipReasonText(entry.reason)
					}));
					for (const warning of Array.isArray(result.warnings) ? result.warnings : []) lines.push(String(warning));
					setNotice({
						tone: skipped.length > 0 ? "warn" : "success",
						title: skipped.length > 0 ? tr("panel.movePartial", {
							count: moved.length,
							skipped: skipped.length
						}) : tr("panel.moveDone", { count: moved.length }),
						lines: capNoticeLines(lines, tr)
					});
				} catch (error) {
					setNotice({
						tone: "error",
						title: tr("panel.moveFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) {
						setBusy("");
						setMoveRequest(null);
					}
				}
			}
			/** Create compressed copies under new ids, then refresh the catalog. */
			async function runCompress(sessionIds, mode) {
				if (busy !== "") return;
				if (refuseDangerous(sessionIds, "compress")) return;
				setBusy("compress");
				setNotice(null);
				try {
					const result = await props.compressSessions(mode, sessionIds);
					const compressed = Array.isArray(result.compressed) ? result.compressed : [];
					const skipped = Array.isArray(result.skipped) ? result.skipped : [];
					await reload({ quiet: true });
					await props.refreshSessions();
					setSelected(/* @__PURE__ */ new Set());
					const lines = [];
					for (const entry of compressed) {
						lines.push(tr(entry.sourceTrashed === true ? "panel.compressSourceTrashed" : "panel.compressSourceKept", {
							source: String(entry.sourceId ?? ""),
							target: String(entry.sessionId ?? "")
						}));
						for (const warning of Array.isArray(entry.warnings) ? entry.warnings : []) lines.push(String(warning));
					}
					for (const entry of skipped) lines.push(tr("panel.moveSkipLine", {
						id: String(entry.id ?? ""),
						reason: skipReasonText(entry.reason)
					}));
					for (const warning of Array.isArray(result.warnings) ? result.warnings : []) lines.push(String(warning));
					setNotice({
						tone: skipped.length > 0 ? "warn" : "success",
						title: skipped.length > 0 ? tr("panel.compressPartial", {
							count: compressed.length,
							skipped: skipped.length
						}) : tr("panel.compressDone", { count: compressed.length }),
						lines: capNoticeLines(lines, tr)
					});
				} catch (error) {
					setNotice({
						tone: "error",
						title: tr("panel.compressFailed"),
						lines: [errorMessageOf(error, tr)]
					});
				} finally {
					if (mountedRef.current) {
						setBusy("");
						setCompressRequest(null);
					}
				}
			}
			const busyExport = busy === "export";
			const busyImport = busy === "import";
			const busyBackup = busy === "workspace-backup";
			const noticeTone = notice === null ? T.success : notice.tone === "error" ? T.error : notice.tone === "warn" ? T.warn : T.success;
			const header = h("div", { className: styles.headerRow }, h("div", { className: styles.headerMain }, h("h1", { className: styles.heading }, tr("panel.title")), h("p", { className: styles.subtitle }, tr("panel.subtitle"))), h("button", {
				type: "button",
				style: buttonStyle("ghost", false),
				onClick: () => {
					reload();
				},
				disabled: phase === "loading"
			}, tr("panel.refresh")));
			let body;
			if (phase === "loading") body = h("div", { className: styles.emptyCard }, tr("panel.loading"));
			else if (phase === "error") body = h("div", {
				className: styles.notice,
				style: { borderLeftColor: T.error },
				role: "alert"
			}, h("span", { className: styles.noticeTitle }, tr("panel.loadFailed")), h("span", { className: styles.noticeLine }, loadError), h("span", null, h("button", {
				type: "button",
				style: buttonStyle("secondary", false),
				onClick: () => {
					reload();
				}
			}, tr("panel.retry"))));
			else if (catalog.sessions.length === 0) body = h("div", { className: styles.emptyCard }, tr("panel.empty"));
			else if (groups.length === 0) body = h("div", { className: styles.emptyCard }, query.trim() !== "" ? tr("panel.emptyFilter") : statusFilter !== "all" ? tr("panel.emptyStatusFilter") : tr("panel.emptyFilter"));
			else body = shownGroups.map((group) => {
				const state = groupSelection(group, selected);
				return h("div", {
					key: group.key === "" ? "ungrouped" : group.key,
					className: styles.group,
					role: "group",
					"aria-label": group.title
				}, h("div", { className: styles.groupHeader }, h("input", {
					type: "checkbox",
					checked: state.all,
					ref: (node) => {
						if (node !== null) node.indeterminate = state.some;
					},
					onChange: () => setMany(group.sessions.map((session) => session.id), !state.all),
					"aria-label": tr("panel.selectGroup", { title: group.title })
				}), h("span", { className: styles.groupTitle }, group.title), group.path === "" ? null : h("span", {
					className: styles.groupPath,
					title: group.path
				}, group.path), group.folders.length > 1 ? h("span", {
					className: styles.groupCount,
					title: group.folders.join("\n"),
					"aria-label": tr("panel.moreFolders", { count: group.folders.length - 1 })
				}, tr("panel.moreFolders", { count: group.folders.length - 1 })) : null, h("span", { className: styles.groupCount }, tr("panel.groupCount", { count: group.sessions.length }))), group.shown.map((session) => {
					const checked = selected.has(session.id);
					const archived = session.archived === true;
					const rowBusy = busy !== "";
					const rowBlock = session.running ? tr("panel.guardActive", { count: 1 }) : "";
					const detail = details[session.id];
					const detailReady = detail !== void 0 && detail.phase === "ready";
					const detailOpen = openDetail === session.id;
					const meta = [];
					if (detailReady) meta.push(formatBytes(detail.sizeBytes));
					if (session.eventCount > 0) meta.push(tr("panel.events", { count: session.eventCount }));
					if (session.cwd !== "") meta.push(session.cwd);
					meta.push(session.id);
					const shortId = session.id.length > 26 ? `${session.id.slice(0, 12)}…${session.id.slice(-8)}` : session.id;
					const metaText = meta.length === 0 ? shortId : meta.join(" · ");
					const displayTitle = session.title !== "" ? session.title : tr("panel.untitled");
					let detailNode = null;
					if (detailOpen) {
						const detailLines = detail === void 0 || detail.phase === "loading" ? [tr("panel.detailLoading")] : detail.phase === "error" ? [tr("panel.detailFailed", { reason: detail.error })] : [
							tr("panel.detailSize", { size: formatBytes(detail.sizeBytes) }),
							tr("panel.detailFormat", { status: detail.legacy === true || detail.formatStatus === "migration-required" ? tr("panel.detailFormatLegacy") : detail.formatStatus === "" || detail.formatStatus === "current" ? tr("panel.detailFormatCurrent") : detail.formatStatus }),
							tr("panel.detailArchived", { status: detail.archived === true ? tr("panel.detailArchivedYes") : tr("panel.detailArchivedNo") }),
							...detail.filePreview === void 0 ? [detail.filePreviewError === "" ? tr("panel.detailFilesLoading") : tr("panel.detailFilesFailed", { reason: detail.filePreviewError })] : detail.filePreview.files.length === 0 ? [tr("panel.detailFilesNone")] : [
								tr("panel.detailFiles", {
									count: detail.filePreview.files.length,
									size: formatBytes(detail.filePreview.totalBytes)
								}),
								...detail.filePreview.files.slice(0, 5).map((file) => tr("panel.detailFileItem", {
									path: file.relative === "" ? file.path : file.relative,
									size: formatBytes(file.bytes),
									weak: file.weak === true ? tr("panel.detailFileWeak") : ""
								})),
								...detail.filePreview.files.length > 5 ? [tr("panel.filesPreviewMore", { count: detail.filePreview.files.length - 5 })] : []
							]
						];
						detailNode = h("div", {
							className: styles.rowDetail,
							"data-session-detail": session.id
						}, linesNode(detailLines));
					}
					return h("div", {
						key: session.id,
						className: styles.rowWrapper
					}, h("div", {
						className: styles.row,
						style: { opacity: archived ? .66 : 1 }
					}, h("div", { className: styles.rowMain }, h("input", {
						type: "checkbox",
						checked,
						className: styles.input,
						onChange: () => {
							toggleSession(session.id);
							loadSessionDetail(session.id);
						},
						"aria-label": tr("panel.selectSession", { title: displayTitle })
					}), h("button", {
						type: "button",
						className: styles.rowDetailToggle,
						onClick: () => toggleSessionDetail(session.id),
						"aria-expanded": detailOpen ? "true" : "false",
						"aria-label": detailOpen ? tr("panel.hideDetail", { title: displayTitle }) : tr("panel.showDetail", { title: displayTitle })
					}, h("span", { className: styles.rowText }, h("span", { className: styles.rowTitle }, session.running ? h("span", {
						className: styles.runningDot,
						"aria-hidden": "true"
					}) : null, displayTitle, session.running ? ` (${tr("panel.running")})` : "", h("span", { className: styles.badge + " " + (archived ? styles.badgeArchived : styles.badgeActive) }, archived ? tr("panel.statusBadgeArchived") : tr("panel.statusBadgeActive")), session.legacy ? h("span", { className: styles.badge + " " + styles.badgeLegacy }, session.storedVersion > 0 ? tr("panel.legacyBadge", { version: session.storedVersion }) : tr("panel.legacyBadgePlain")) : null), h("span", {
						className: styles.rowMeta,
						title: session.id
					}, metaText)))), h("span", { className: styles.rowActions }, session.legacy ? h("button", {
						type: "button",
						style: rowButtonStyle("secondary", rowBusy),
						disabled: rowBusy,
						onClick: () => requestMigrateConfirm([session.id])
					}, tr("panel.upgradeFormat")) : null, archived ? h("button", {
						type: "button",
						style: rowButtonStyle("ghost", rowBusy),
						disabled: rowBusy,
						onClick: () => {
							runAction("unarchive", [session.id]);
						}
					}, tr("panel.unarchive")) : h("button", {
						type: "button",
						style: rowButtonStyle("ghost", rowBusy || rowBlock !== ""),
						disabled: rowBusy || rowBlock !== "",
						title: rowBlock === "" ? void 0 : rowBlock,
						onClick: () => {
							runAction("archive", [session.id]);
						}
					}, tr("panel.archive")), h("button", {
						type: "button",
						style: rowButtonStyle("dangerGhost", rowBusy || rowBlock !== ""),
						disabled: rowBusy || rowBlock !== "",
						title: rowBlock === "" ? void 0 : rowBlock,
						onClick: () => requestDeleteConfirm([session.id])
					}, tr("panel.delete")))), detailNode);
				}));
			});
			const workspaceCount = catalog.workspaces.length;
			const workspaceOptions = catalog.workspaces.filter((workspace) => workspace.workspaceId !== "").map((workspace) => h("option", {
				key: workspace.workspaceId,
				value: workspace.workspaceId
			}, workspaceChoiceLabel(workspace, catalog.workspaces)));
			const statChip = (label, value) => h("span", { className: styles.statChip }, h("span", { className: styles.statLabel }, label), h("span", { className: styles.statValue }, String(value)));
			const statsRow = h("div", { className: styles.statsRow }, statChip(tr("panel.statSessions"), total), statChip(tr("panel.statWorkspaces"), workspaceCount), statChip(tr("panel.statArchived"), counts.archived), statChip(tr("panel.statLegacy"), legacyCount), h("span", { className: styles.statsSpacer }), h("button", {
				type: "button",
				style: buttonStyle("secondary", legacyCount === 0 || busy !== ""),
				disabled: legacyCount === 0 || busy !== "",
				onClick: batchMigrate,
				title: tr("panel.upgradeHint")
			}, tr("panel.upgradeLegacy")));
			const statusFilterRow = h("div", {
				className: styles.segmented,
				role: "group",
				"aria-label": tr("panel.statusFilter")
			}, h("button", {
				type: "button",
				className: styles.segment,
				"aria-pressed": statusFilter === "all" ? "true" : "false",
				onClick: () => setStatusFilter("all")
			}, tr("panel.statusAll"), h("span", { className: styles.segmentCount }, String(counts.all))), h("button", {
				type: "button",
				className: styles.segment,
				"aria-pressed": statusFilter === "active" ? "true" : "false",
				onClick: () => setStatusFilter("active")
			}, tr("panel.statusActive"), h("span", { className: styles.segmentCount }, String(counts.active))), h("button", {
				type: "button",
				className: styles.segment,
				"aria-pressed": statusFilter === "archived" ? "true" : "false",
				onClick: () => setStatusFilter("archived")
			}, tr("panel.statusArchived"), h("span", { className: styles.segmentCount }, String(counts.archived))));
			const searchRow = h("div", { className: styles.searchRow }, h("input", {
				type: "search",
				value: query,
				placeholder: tr("panel.search"),
				"aria-label": tr("panel.search"),
				onChange: (event) => setQuery(event.target.value),
				className: styles.search
			}), h("label", { className: styles.sortField }, h("span", { className: styles.sortLabel }, tr("panel.sortBy")), h("select", {
				className: styles.select,
				value: sortBy,
				onChange: (event) => setSortBy(SESSION_SORTS.has(event.target.value) ? event.target.value : "recent"),
				"aria-label": tr("panel.sortBy")
			}, h("option", { value: "recent" }, tr("panel.sortRecent")), h("option", { value: "created" }, tr("panel.sortCreated")), h("option", { value: "title" }, tr("panel.sortTitle")), h("option", { value: "path" }, tr("panel.sortPath")))), h("div", { className: styles.selectActions }, h("button", {
				type: "button",
				style: buttonStyle("secondary", allVisible.length === 0),
				disabled: allVisible.length === 0,
				onClick: () => setMany(allVisible, true)
			}, tr("panel.selectAll")), h("button", {
				type: "button",
				style: buttonStyle("secondary", allVisible.length === 0),
				disabled: allVisible.length === 0,
				onClick: () => setMany(allVisible, false)
			}, tr("panel.selectNone"))));
			const selectionBar = selectedCount === 0 ? null : h("div", {
				className: styles.selectionBar,
				role: "group",
				"aria-label": tr("panel.selectedCount", {
					selected: selectedCount,
					total
				})
			}, h("span", { className: styles.selectionInfo }, tr("panel.selectedCount", {
				selected: selectedCount,
				total
			})), hiddenSelected > 0 ? h("span", { className: styles.selectionHidden }, tr("panel.selectedHidden", { count: hiddenSelected })) : null, guardMessages.length > 0 ? h("span", { className: styles.selectionGuard }, guardMessages.join(" ")) : null, h("div", { className: styles.selectionActions }, h("button", {
				type: "button",
				style: buttonStyle("primary", busy !== ""),
				disabled: busy !== "",
				onClick: () => {
					runExport();
				},
				"aria-busy": busyExport ? "true" : void 0
			}, busyExport ? tr("panel.exporting") : tr("panel.export")), h("button", {
				type: "button",
				style: buttonStyle("secondary", busy !== "" || archiveBlock.length > 0),
				disabled: busy !== "" || archiveBlock.length > 0,
				title: archiveBlock.length > 0 ? archiveBlock.join(" ") : void 0,
				onClick: batchArchive
			}, tr("panel.archive")), h("button", {
				type: "button",
				style: buttonStyle("secondary", busy !== ""),
				disabled: busy !== "",
				onClick: batchUnarchive
			}, tr("panel.unarchive")), h("button", {
				type: "button",
				style: buttonStyle("secondary", busy !== "" || moveBlock.length > 0),
				disabled: busy !== "" || moveBlock.length > 0,
				title: moveBlock.length > 0 ? moveBlock.join(" ") : void 0,
				onClick: requestMoveConfirm
			}, tr("panel.moveToWorkspace")), h("button", {
				type: "button",
				style: buttonStyle("secondary", busy !== "" || compressBlock.length > 0),
				disabled: busy !== "" || compressBlock.length > 0,
				title: compressBlock.length > 0 ? compressBlock.join(" ") : void 0,
				onClick: requestCompressConfirm
			}, tr("panel.compressTo")), h("button", {
				type: "button",
				style: buttonStyle("dangerGhost", busy !== "" || deleteBlock.length > 0),
				disabled: busy !== "" || deleteBlock.length > 0,
				title: deleteBlock.length > 0 ? deleteBlock.join(" ") : void 0,
				onClick: batchDelete
			}, tr("panel.delete"))));
			const sessionsPanel = h("section", {
				className: styles.sessionsPanel,
				"aria-label": tr("panel.title")
			}, h("div", { className: styles.sectionHeader }, h("h2", { className: styles.sectionTitle }, tr("panel.statSessions")), h("span", { className: styles.sectionMeta }, tr("panel.searchCount", {
				matched: matchedCount,
				total
			}))), h("div", { className: styles.sessionsToolbar }, searchRow, statusFilterRow), selectionBar, body, truncated ? h("div", { className: styles.loadMoreRow }, h("span", { className: styles.loadMoreInfo }, tr("panel.shownSessions", {
				shown: shownCount,
				total: matchedCount
			})), h("button", {
				type: "button",
				style: buttonStyle("secondary", false),
				onClick: () => setGroupLimit((current) => current + GROUP_PAGE_SIZE)
			}, tr("panel.loadMoreSessions", {
				shown: shownCount,
				total: matchedCount
			}))) : null);
			const checkRow = (checked, disabled, onChange, label, hint) => h("label", { className: styles.checkRow }, h("input", {
				type: "checkbox",
				checked,
				disabled,
				onChange
			}), h("span", { className: styles.checkText }, h("span", null, label), h("span", { className: styles.modeHint }, hint)));
			const modeGrid = h("div", { className: styles.modeGrid }, h("label", { className: mode === "compact" ? styles.modeCard + " " + styles.modeCardActive : styles.modeCard }, h("input", {
				type: "radio",
				name: "session-kit-export-mode",
				value: "compact",
				checked: mode === "compact",
				disabled: busy !== "",
				onChange: () => setMode("compact")
			}), h("span", { className: styles.modeCardText }, h("span", { className: styles.modeCardTitle }, tr("panel.modeCompact")), h("span", { className: styles.modeHint }, tr("panel.modeCompactHint")))), h("label", { className: mode === "compressed" ? styles.modeCard + " " + styles.modeCardActive : styles.modeCard }, h("input", {
				type: "radio",
				name: "session-kit-export-mode",
				value: "compressed",
				checked: mode === "compressed",
				disabled: busy !== "",
				onChange: () => setMode("compressed")
			}), h("span", { className: styles.modeCardText }, h("span", { className: styles.modeCardTitle }, tr("panel.modeCompressed")), h("span", { className: styles.modeHint }, tr("panel.modeCompressedHint")))), h("label", { className: mode === "full" ? styles.modeCard + " " + styles.modeCardActive : styles.modeCard }, h("input", {
				type: "radio",
				name: "session-kit-export-mode",
				value: "full",
				checked: mode === "full",
				disabled: busy !== "",
				onChange: () => setMode("full")
			}), h("span", { className: styles.modeCardText }, h("span", { className: styles.modeCardTitle }, tr("panel.modeFull")), h("span", { className: styles.modeHint }, tr("panel.modeFullHint")))));
			const exportOptions = h("div", {
				className: styles.exportOptions,
				role: "group",
				"aria-label": tr("panel.exportOptions")
			}, modeGrid, h("div", { className: styles.optionList }, checkRow(includeAttachments, busy !== "", (event) => setIncludeAttachments(event.target.checked), tr("panel.attachments"), tr("panel.attachmentsHint")), checkRow(includeWorkspaceFiles, busy !== "", (event) => setIncludeWorkspaceFiles(event.target.checked), tr("panel.workspaceFiles"), tr("panel.workspaceFilesHint")), checkRow(includeSubagents, busy !== "", (event) => setIncludeSubagents(event.target.checked), tr("panel.subagents"), tr("panel.subagentsHint"))));
			const exportPanel = h("div", { className: styles.toolCard }, h("div", { className: styles.toolCardHeader }, h("h3", { className: styles.toolCardTitle }, tr("panel.exportSection")), h("p", { className: styles.toolCardHint }, tr("panel.exportCardHint"))), exportOptions, h("p", { className: styles.toolCardStatus }, selectedCount === 0 ? tr("panel.exportNeedSelection") : tr("panel.exportReady", { count: selectedCount })), h("div", { className: styles.toolActions }, h("button", {
				type: "button",
				style: buttonStyle("primary", busy !== "" || selectedCount === 0),
				disabled: busy !== "" || selectedCount === 0,
				onClick: () => {
					runExport();
				},
				"aria-busy": busyExport ? "true" : void 0
			}, busyExport ? tr("panel.exporting") : tr("panel.export"))));
			const backupWorkspaces = catalog.workspaces.filter((workspace) => workspace.workspaceId !== "");
			const backupAllSelected = backupWorkspaces.length > 0 && backupWorkspaces.every((workspace) => workspaceBackupIds.has(workspace.workspaceId));
			const toggleBackupWorkspace = (workspaceId, checked) => {
				setWorkspaceBackupIds((previous) => {
					const next = new Set(previous);
					if (checked) next.add(workspaceId);
					else next.delete(workspaceId);
					return next;
				});
			};
			const workspaceBackupPanel = h("div", { className: styles.toolCard }, h("div", { className: styles.toolCardHeader }, h("h3", { className: styles.toolCardTitle }, tr("panel.workspaceBackupSection")), h("p", { className: styles.toolCardHint }, tr("panel.workspaceBackupHint"))), h("div", { className: styles.fieldColumn }, h("span", { className: styles.fieldLabel }, tr("panel.workspaceBackupSelect")), backupWorkspaces.length === 0 ? h("p", { className: styles.toolCardStatus }, tr("panel.workspaceBackupNoTarget")) : h("div", {
				className: styles.optionList,
				role: "group",
				"aria-label": tr("panel.workspaceBackupSelect")
			}, checkRow(backupAllSelected, busy !== "", (event) => {
				setWorkspaceBackupIds(event.target.checked ? new Set(backupWorkspaces.map((workspace) => workspace.workspaceId)) : /* @__PURE__ */ new Set());
			}, tr("panel.workspaceBackupSelectAll"), tr("panel.workspaceBackupSelected", { count: workspaceBackupIds.size })), ...backupWorkspaces.map((workspace) => h("div", { key: workspace.workspaceId }, checkRow(workspaceBackupIds.has(workspace.workspaceId), busy !== "", (event) => toggleBackupWorkspace(workspace.workspaceId, event.target.checked), workspace.title !== "" ? workspace.title : workspace.workspaceId, [
				workspace.path,
				workspace.folders.length > 1 ? tr("panel.moreFolders", { count: workspace.folders.length - 1 }) : "",
				tr("panel.groupCount", { count: workspace.sessionIds.length })
			].filter((part) => part !== "").join(" · ")))))), h("p", { className: styles.toolCardStatus }, tr("panel.workspaceBackupNote")), h("div", { className: styles.toolActions }, h("button", {
				type: "button",
				style: buttonStyle("secondary", busy !== "" || workspaceBackupIds.size === 0),
				disabled: busy !== "" || workspaceBackupIds.size === 0,
				onClick: () => {
					runWorkspaceBackup();
				},
				"aria-busy": busyBackup ? "true" : void 0
			}, busyBackup ? tr("panel.workspaceBackuping") : tr("panel.workspaceBackupButton"))));
			const archiveTargets = catalog.workspaces.filter((workspace) => workspace.workspaceId !== "");
			const selectedArchiveTarget = workspaceArchiveTarget !== "" && archiveTargets.some((workspace) => workspace.workspaceId === workspaceArchiveTarget) ? workspaceArchiveTarget : "";
			const archiveBusy = workspaceArchiveBusy !== "";
			const archiveTargetWorkspace = archiveTargets.find((workspace) => workspace.workspaceId === selectedArchiveTarget);
			const archiveTargetRunning = archiveTargetWorkspace === void 0 ? 0 : archiveTargetWorkspace.sessionIds.filter((id) => {
				const session = catalog.sessions.find((entry) => entry.id === id);
				return session !== void 0 && session.running === true;
			}).length;
			const archiveTargetBlock = archiveTargetRunning > 0;
			const workspaceArchivePanel = h("div", { className: styles.toolCard }, h("div", { className: styles.toolCardHeader }, h("h3", { className: styles.toolCardTitle }, tr("panel.workspaceArchiveSection")), h("p", { className: styles.toolCardHint }, tr("panel.workspaceArchiveHint"))), archiveTargets.length === 0 ? h("p", { className: styles.toolCardStatus }, tr("panel.workspaceArchiveNoTarget")) : h("div", { className: styles.fieldColumn }, h("label", {
				className: styles.fieldLabel,
				htmlFor: "session-kit-archive-target"
			}, tr("panel.workspaceArchiveSelect")), h("select", {
				id: "session-kit-archive-target",
				className: styles.select,
				value: selectedArchiveTarget,
				disabled: archiveBusy,
				onChange: (event) => setWorkspaceArchiveTarget(event.target.value)
			}, h("option", { value: "" }, tr("panel.workspaceArchivePlaceholder")), ...archiveTargets.map((workspace) => h("option", {
				key: workspace.workspaceId,
				value: workspace.workspaceId
			}, workspaceChoiceLabel(workspace, catalog.workspaces)))), archiveTargetBlock ? h("p", {
				className: styles.toolCardStatus,
				style: { color: T.warn }
			}, tr("panel.workspaceArchiveActive", { count: archiveTargetRunning })) : null), h("div", { className: styles.toolActions }, h("button", {
				type: "button",
				style: buttonStyle("secondary", archiveBusy || selectedArchiveTarget === "" || archiveTargetBlock),
				disabled: archiveBusy || selectedArchiveTarget === "" || archiveTargetBlock,
				title: archiveTargetBlock ? tr("panel.workspaceArchiveActive", { count: archiveTargetRunning }) : void 0,
				onClick: () => askArchiveWorkspace(selectedArchiveTarget)
			}, tr("panel.workspaceArchiveButton"))), h("div", { className: styles.archiveListHeader }, h("span", { className: styles.fieldLabel }, tr("panel.workspaceArchiveListTitle")), h("button", {
				type: "button",
				style: rowButtonStyle("ghost", archiveBusy || workspaceArchiveState.phase === "loading"),
				disabled: archiveBusy || workspaceArchiveState.phase === "loading",
				onClick: () => {
					reloadWorkspaceArchives();
				}
			}, tr("panel.workspaceArchiveListReload"))), workspaceArchiveState.phase === "loading" ? h("p", { className: styles.toolCardStatus }, tr("panel.workspaceArchiveLoading")) : workspaceArchiveState.phase === "error" ? h("p", { className: styles.toolCardStatus }, tr("panel.workspaceArchiveLoadFailed")) : workspaceArchiveState.archives.length === 0 ? h("p", { className: styles.toolCardStatus }, tr("panel.workspaceArchiveListEmpty")) : h("div", { className: styles.archiveList }, ...workspaceArchiveState.archives.map((archive) => {
				const title = archive.workspace.title !== "" ? archive.workspace.title : archive.workspace.path || archive.archiveId;
				const restoring = workspaceArchiveBusy === `restore:${archive.archiveId}`;
				return h("div", {
					key: archive.archiveId,
					className: styles.archiveItem
				}, h("div", { className: styles.archiveHead }, h("strong", { className: styles.archiveTitle }, title), h("span", { className: styles.archiveBadge }, tr(archive.status === "partial" ? "panel.workspaceArchiveStatusPartial" : "panel.workspaceArchiveStatusReady"))), h("div", { className: styles.archiveMeta }, archive.workspace.folders.length > 1 ? `${archive.workspace.path} · ${tr("panel.moreFolders", { count: archive.workspace.folders.length - 1 })}` : archive.workspace.path), h("div", { className: styles.archiveMeta }, tr("panel.workspaceArchiveMeta", {
					count: archive.sessionCount,
					date: formatDateTime(archive.archivedAt)
				})), archive.status === "partial" ? h("div", { className: styles.archiveMeta }, [archive.pendingSessionIds.length > 0 ? tr("panel.workspaceArchiveRestorePartial", { count: archive.pendingSessionIds.length }) : "", archive.pendingResourcePaths.length > 0 ? tr("panel.workspaceArchiveRestoreResourcePartial", { count: archive.pendingResourcePaths.length }) : ""].filter((part) => part !== "").join(" · ")) : null, h("div", { className: styles.archiveActions }, h("button", {
					type: "button",
					style: rowButtonStyle("ghost", archiveBusy),
					disabled: archiveBusy,
					onClick: () => {
						runRestoreWorkspace(archive);
					}
				}, restoring ? tr("panel.workspaceArchiveRestoring") : tr("panel.workspaceArchiveRestore"))));
			})), workspaceArchiveState.warnings.length > 0 ? h("div", { className: styles.lines }, workspaceArchiveState.warnings.map((warning, index) => h("span", {
				key: `archive-warning-${index}`,
				className: styles.noticeLine
			}, warning))) : null);
			const importOptions = h("div", {
				className: styles.optionList,
				role: "group",
				"aria-label": tr("panel.importOptions")
			}, checkRow(restoreWorkspaceFiles, busy !== "", (event) => setRestoreWorkspaceFiles(event.target.checked), tr("panel.restoreWorkspaceFiles"), tr("panel.restoreWorkspaceFilesHint")), checkRow(skipDuplicates, busy !== "", (event) => setSkipDuplicates(event.target.checked), tr("panel.skipDuplicates"), tr("panel.skipDuplicatesHint")));
			const archivePanel = h("div", {
				className: styles.tabPanel,
				role: "tabpanel",
				id: "session-kit-tabpanel-archive",
				"aria-labelledby": "session-kit-tab-archive"
			}, h("div", { className: styles.fieldColumn }, h("label", {
				className: styles.fieldLabel,
				htmlFor: "session-kit-import-workspace"
			}, tr("panel.importWorkspaceTarget")), h("select", {
				id: "session-kit-import-workspace",
				className: styles.select,
				value: importWorkspaceId,
				disabled: busy !== "",
				onChange: (event) => setImportWorkspaceId(event.target.value)
			}, h("option", { value: "" }, tr("panel.importWorkspaceDefault")), ...workspaceOptions)), importOptions, h("div", { className: styles.toolActions }, h("button", {
				type: "button",
				style: buttonStyle("secondary", busy !== ""),
				disabled: busy !== "",
				onClick: pickFile,
				"aria-busy": busyImport ? "true" : void 0
			}, busyImport ? tr("panel.importing") : tr("panel.import")), h("input", {
				ref: fileInputRef,
				type: "file",
				accept: ".zip,.jsonl,application/zip,application/jsonl,application/x-ndjson",
				className: styles.hiddenInput,
				onChange: onFileChange,
				"aria-hidden": "true",
				tabIndex: -1
			})), h("p", { className: styles.toolCardHint }, tr("panel.importHint")));
			const shareResultNode = shareResult === null ? null : h("div", {
				className: styles.notice,
				style: { borderLeftColor: shareResult.phase === "error" ? T.error : T.success },
				role: shareResult.phase === "error" ? "alert" : "status",
				"aria-live": "polite"
			}, shareResult.phase === "error" ? [h("span", {
				key: "title",
				className: styles.noticeTitle
			}, tr("panel.shareFailed")), h("span", {
				key: "error",
				className: styles.noticeLine
			}, shareResult.error)] : shareResult.phase === "success" ? [
				h("span", {
					key: "title",
					className: styles.noticeTitle
				}, tr("panel.shareSuccess")),
				h("span", {
					key: "id",
					className: styles.noticeLine
				}, tr("panel.shareSessionId", { id: shareResult.sessionId })),
				shareResult.title !== "" ? h("span", {
					key: "session-title",
					className: styles.noticeLine
				}, shareResult.title) : null,
				h("span", {
					key: "count",
					className: styles.noticeLine
				}, tr("panel.shareEventCount", { count: shareResult.eventCount })),
				...shareResult.warnings.map((warning, index) => h("span", {
					key: "warning-" + index,
					className: styles.noticeLine
				}, warning))
			] : [h("span", {
				key: "busy",
				className: styles.noticeTitle
			}, tr("panel.shareImporting"))]);
			const sharePanel = h("div", {
				className: styles.tabPanel,
				role: "tabpanel",
				id: "session-kit-tabpanel-share",
				"aria-labelledby": "session-kit-tab-share"
			}, h("div", {
				className: styles.shareForm,
				role: "group",
				"aria-label": tr("panel.shareTitle")
			}, h("input", {
				type: "text",
				value: shareInput,
				placeholder: tr("panel.sharePlaceholder"),
				"aria-label": tr("panel.sharePlaceholder"),
				disabled: shareBusy,
				onChange: (event) => setShareInput(event.target.value),
				className: styles.search
			}), h("select", {
				value: shareWorkspaceId,
				disabled: shareBusy,
				"aria-label": tr("panel.shareWorkspace"),
				onChange: (event) => setShareWorkspaceId(event.target.value),
				className: styles.select
			}, h("option", { value: "" }, tr("panel.shareWorkspaceDefault")), ...workspaceOptions), h("input", {
				type: "text",
				value: shareTitle,
				placeholder: tr("panel.shareTitleLabel"),
				"aria-label": tr("panel.shareTitleLabel"),
				disabled: shareBusy,
				onChange: (event) => setShareTitle(event.target.value),
				className: styles.search
			}), h("button", {
				type: "button",
				style: buttonStyle("secondary", shareBusy),
				disabled: shareBusy,
				onClick: () => {
					runShareImport();
				},
				"aria-busy": shareBusy ? "true" : void 0
			}, shareBusy ? tr("panel.shareImporting") : tr("panel.shareImport"))), h("div", { className: styles.lines }, h("span", { className: styles.modeHint }, tr("panel.shareRiskPublic")), h("span", { className: styles.modeHint }, tr("panel.shareRiskNew"))), shareResultNode);
			const importTabButton = (id, label) => h("button", {
				type: "button",
				role: "tab",
				id: "session-kit-tab-" + id,
				"aria-selected": importTab === id ? "true" : "false",
				"aria-controls": "session-kit-tabpanel-" + id,
				tabIndex: importTab === id ? 0 : -1,
				className: styles.tab,
				onClick: () => setImportTab(id)
			}, label);
			const importPanel = h("div", { className: styles.toolCard }, h("div", { className: styles.toolCardHeader }, h("h3", { className: styles.toolCardTitle }, tr("panel.importSection")), h("p", { className: styles.toolCardHint }, tr("panel.importCardHint"))), h("div", {
				className: styles.tabs,
				role: "tablist",
				"aria-label": tr("panel.importSection")
			}, importTabButton("archive", tr("panel.tabArchive")), importTabButton("share", tr("panel.tabShare"))), importTab === "archive" ? archivePanel : sharePanel);
			const trashOperations = Array.isArray(trash.operations) ? trash.operations : [];
			const trashTotalBytes = trashOperations.reduce((sum, operation) => sum + (Number.isFinite(operation.bytes) ? operation.bytes : 0), 0);
			const trashPanel = h("div", { className: styles.toolCard }, h("div", { className: styles.toolCardHeader }, h("h3", { className: styles.toolCardTitle }, tr("panel.trashSection")), h("p", { className: styles.toolCardHint }, tr("panel.trashHint"))), h("p", { className: styles.toolCardStatus }, trashOperations.length === 0 ? trash.phase === "loading" ? tr("panel.trashLoading") : tr("panel.trashEmpty") : tr("panel.trashSummary", {
				count: trashOperations.length,
				size: formatBytes(trashTotalBytes)
			})), ...(Array.isArray(trash.warnings) ? trash.warnings : []).map((warning, index) => h("p", {
				key: `trash-warning-${index}`,
				className: styles.toolCardStatus,
				style: { color: T.warn }
			}, warning)), trashOperations.length === 0 ? null : h("div", { className: styles.trashList }, trashOperations.map((operation) => {
				const archivedCount = Array.isArray(operation.archived) ? operation.archived.length : 0;
				const pinnedCount = Array.isArray(operation.pinned) ? operation.pinned.length : 0;
				const restoring = trashBusy === "restore:" + operation.operationId;
				const restorable = operation.restorable === true;
				const meta = [tr("panel.trashOpMeta", {
					sessions: Number.isFinite(operation.sessionCount) ? operation.sessionCount : 0,
					size: formatBytes(Number.isFinite(operation.bytes) ? operation.bytes : 0)
				})];
				if (archivedCount > 0) meta.push(tr("panel.trashArchived", { count: archivedCount }));
				if (pinnedCount > 0) meta.push(tr("panel.trashPinned", { count: pinnedCount }));
				return h("div", {
					key: operation.operationId,
					className: styles.trashOp
				}, h("div", { className: styles.trashOpHead }, h("span", { className: styles.trashOpTitle }, formatDateTime(pickString(operation.createdAt)) || operation.operationId), h("span", { className: restorable ? styles.badge : styles.badge + " " + styles.badgeLegacy }, restorable ? tr("panel.trashRestorable") : tr("panel.trashNotRestorable"))), h("span", { className: styles.trashOpMeta }, meta.join(" · ")), h("div", { className: styles.trashOpActions }, h("button", {
					type: "button",
					style: rowButtonStyle("ghost", !restorable || trashBusy !== ""),
					disabled: !restorable || trashBusy !== "",
					onClick: () => {
						restoreTrashOp(operation);
					}
				}, restoring ? tr("panel.trashRestoring") : tr("panel.trashRestore")), h("button", {
					type: "button",
					style: rowButtonStyle("dangerGhost", trashBusy !== ""),
					disabled: trashBusy !== "",
					onClick: () => askTrashPurge([operation])
				}, tr("panel.trashPurge"))));
			})), h("div", { className: styles.toolActions }, h("button", {
				type: "button",
				style: buttonStyle("ghost", false),
				disabled: trashBusy !== "" || trash.phase === "loading",
				onClick: () => {
					reloadTrash();
				}
			}, tr("panel.trashReload")), h("button", {
				type: "button",
				style: buttonStyle("dangerGhost", trashOperations.length === 0 || trashBusy !== ""),
				disabled: trashOperations.length === 0 || trashBusy !== "",
				onClick: () => askTrashPurge(trashOperations)
			}, tr("panel.trashPurgeAll"))));
			const attachmentPanel = h("div", { className: styles.toolCard }, h("div", { className: styles.toolCardHeader }, h("h3", { className: styles.toolCardTitle }, tr("panel.attachmentSection")), h("p", { className: styles.toolCardHint }, tr("panel.attachmentHint"))), h("div", { className: styles.toolActions }, h("button", {
				type: "button",
				style: buttonStyle("secondary", attachmentBusy),
				disabled: attachmentBusy,
				onClick: () => {
					runAttachmentReport();
				}
			}, attachmentBusy ? tr("panel.attachmentChecking") : tr("panel.attachmentCheck"))));
			const toolTabs = [
				{
					id: "export",
					label: tr("panel.toolsTabExport")
				},
				{
					id: "workspaces",
					label: tr("panel.toolsTabWorkspaces")
				},
				{
					id: "import",
					label: tr("panel.toolsTabImport")
				},
				{
					id: "trash",
					label: tr("panel.toolsTabTrash")
				},
				{
					id: "checks",
					label: tr("panel.toolsTabChecks")
				}
			];
			const toolsPanel = h("aside", {
				className: styles.toolsPanel,
				"aria-label": tr("panel.tools")
			}, h("div", {
				className: styles.toolsTabs,
				role: "tablist",
				"aria-label": tr("panel.tools")
			}, ...toolTabs.map((tab) => h("button", {
				key: tab.id,
				type: "button",
				role: "tab",
				className: styles.toolsTab + (toolsTab === tab.id ? " " + styles.toolsTabActive : ""),
				"aria-selected": toolsTab === tab.id ? "true" : "false",
				onClick: () => setToolsTab(tab.id)
			}, tab.label))), h("div", {
				className: styles.toolsTabBody,
				role: "tabpanel"
			}, toolsTab === "export" ? h(react.default.Fragment, null, exportPanel, workspaceBackupPanel) : toolsTab === "workspaces" ? workspaceArchivePanel : toolsTab === "import" ? importPanel : toolsTab === "trash" ? trashPanel : attachmentPanel));
			const mainGrid = h("div", { className: styles.mainGrid }, sessionsPanel, toolsPanel);
			const noticeCard = notice === null ? null : h("div", {
				className: styles.notice,
				style: { borderLeftColor: noticeTone },
				role: notice.tone === "error" ? "alert" : "status",
				"aria-live": "polite"
			}, h("div", { className: styles.noticeHeader }, h("span", {
				className: styles.noticeTitle,
				style: { flex: "1 1 auto" }
			}, notice.title), h("button", {
				type: "button",
				style: {
					...buttonStyle("ghost", false),
					height: 24,
					padding: "0 8px"
				},
				onClick: () => setNotice(null),
				"aria-label": tr("panel.dismiss")
			}, "×")), notice.lines.map((line, index) => h("span", {
				key: `${index}-${line.slice(0, 12)}`,
				className: styles.noticeLine
			}, line)));
			const confirmDialog = confirmDelete === null ? null : confirmDialogNode({
				tr,
				title: tr("panel.confirmDeleteTitle"),
				body: tr("panel.confirmDeleteBody", { count: confirmDelete.sessionIds.length }),
				control: h("div", { className: styles.dialogParts }, h("label", { className: styles.modeLabel }, h("input", {
					type: "checkbox",
					checked: confirmDelete.removeFiles === true,
					disabled: busy !== "" || confirmDelete.previewLoading === true,
					onChange: (event) => {
						toggleDeleteRemoveFiles(event.target.checked);
					}
				}), h("span", null, tr("panel.removeFiles"), h("span", {
					className: styles.badge,
					style: {
						marginLeft: 6,
						color: T.warn,
						border: `1px solid ${T.border}`
					}
				}, tr("panel.experimental")), h("span", { className: styles.modeHint }, tr("panel.removeFilesHint")))), h("label", {
					className: styles.modeLabel,
					style: { color: T.error }
				}, h("input", {
					type: "checkbox",
					checked: confirmDelete.permanent === true,
					disabled: busy !== "",
					onChange: (event) => toggleDeletePermanent(event.target.checked)
				}), h("span", null, tr("panel.permanentDelete"), h("span", {
					className: styles.modeHint,
					style: { color: T.error }
				}, tr("panel.permanentRisk"))))),
				items: confirmDelete.titles,
				details: deleteDialogDetails(confirmDelete),
				moreKey: "panel.confirmMore",
				note: tr("panel.deleteNote"),
				confirmRole: "danger",
				confirmLabel: confirmDelete.permanent === true || confirmDelete.removeFiles === true && confirmDelete.preview !== null && confirmDelete.preview.files.length > 0 ? tr("panel.continue") : tr("panel.confirmDelete"),
				busyLabel: tr("panel.deleting"),
				busy: busy !== "",
				busyAction: busy === "delete",
				confirmDisabled: confirmDelete.removeFiles === true && (confirmDelete.previewLoading === true || confirmDelete.preview === null || confirmDelete.preview.files.length > 0 && confirmDelete.selectedFiles.size === 0),
				onCancel: () => setConfirmDelete(null),
				onConfirm: handleDeleteConfirm
			});
			const filesDialog = confirmFiles === null ? null : confirmDialogNode(confirmFiles.permanent === true ? {
				tr,
				title: tr("panel.confirmPermanentTitle"),
				body: confirmFiles.removeFiles === true && confirmFiles.files.length > 0 ? tr("panel.confirmPermanentWithFilesBody", {
					count: confirmFiles.sessionIds.length,
					files: confirmFiles.files.length,
					size: formatBytes(confirmFiles.totalBytes)
				}) : tr("panel.confirmPermanentBody", { count: confirmFiles.sessionIds.length }),
				items: [...confirmFiles.titles, ...confirmFiles.files.map((file) => tr("panel.filesItem", {
					path: file.relative !== "" ? file.relative : file.path,
					size: formatBytes(file.bytes)
				}))],
				details: linesNode([
					tr("panel.permanentRisk"),
					...confirmFiles.warnings,
					...confirmFiles.skipped.slice(0, 8).map((entry) => tr("panel.filesSkipLine", {
						path: entry.path === "" ? tr("panel.unknownPath") : entry.path,
						reason: entry.reason === "" ? tr("panel.unknownReason") : entry.reason
					}))
				]),
				moreKey: "panel.confirmMoreItems",
				note: "",
				danger: true,
				confirmRole: "danger",
				confirmLabel: tr("panel.confirmPermanent"),
				busyLabel: tr("panel.permanentDeleting"),
				busy: busy !== "",
				busyAction: busy === "delete",
				onCancel: () => setConfirmFiles(null),
				onConfirm: () => {
					runAction("delete", confirmFiles.sessionIds, {
						removeFiles: confirmFiles.removeFiles === true,
						selectedFiles: confirmFiles.files.map((file) => file.path),
						permanent: true
					});
				}
			} : {
				tr,
				title: tr("panel.confirmFilesTitle"),
				body: tr("panel.confirmFilesBody", {
					count: confirmFiles.sessionIds.length,
					files: confirmFiles.files.length,
					size: formatBytes(confirmFiles.totalBytes)
				}),
				items: confirmFiles.files.map((file) => tr("panel.filesItem", {
					path: file.relative !== "" ? file.relative : file.path,
					size: formatBytes(file.bytes)
				})),
				details: linesNode([
					...confirmFiles.warnings,
					...confirmFiles.skipped.slice(0, 8).map((entry) => tr("panel.filesSkipLine", {
						path: entry.path === "" ? tr("panel.unknownPath") : entry.path,
						reason: entry.reason === "" ? tr("panel.unknownReason") : entry.reason
					})),
					tr("panel.filesRiskBestEffort"),
					tr("panel.filesRiskShared"),
					tr("panel.filesRiskTrash")
				]),
				moreKey: "panel.filesMore",
				note: tr("panel.confirmFilesNote"),
				confirmRole: "danger",
				confirmLabel: tr("panel.confirmDeleteWithFiles"),
				busyLabel: tr("panel.deleting"),
				busy: busy !== "",
				busyAction: busy === "delete",
				onCancel: () => setConfirmFiles(null),
				onConfirm: () => {
					runAction("delete", confirmFiles.sessionIds, {
						removeFiles: true,
						selectedFiles: confirmFiles.files.map((file) => file.path)
					});
				}
			});
			const migrateDialog = confirmMigrate === null ? null : confirmDialogNode({
				tr,
				title: tr("panel.confirmMigrateTitle"),
				body: tr("panel.confirmMigrateBody", { count: confirmMigrate.sessionIds.length }),
				items: confirmMigrate.items,
				note: tr("panel.migrateNote"),
				confirmRole: "primary",
				confirmLabel: tr("panel.confirmMigrate"),
				busyLabel: tr("panel.migrating"),
				busy: busy !== "",
				busyAction: busy === "migrate",
				onCancel: () => setConfirmMigrate(null),
				onConfirm: () => {
					runMigrate(confirmMigrate.sessionIds);
				}
			});
			const moveWorkspaceRecord = catalog.workspaces.find((workspace) => workspace.workspaceId === moveTarget);
			const movePathValid = isAbsolutePath(moveNewPath.trim());
			const firstMoveWorkspaceId = catalog.workspaces.find((workspace) => workspace.workspaceId !== "")?.workspaceId ?? "";
			const moveTargetKindEffective = moveRegroup ? "existing" : moveTargetKind;
			const moveTargetValid = moveTargetKindEffective === "new" ? movePathValid : moveTarget !== "";
			const moveTargetLabel = moveTargetKindEffective === "new" ? moveNewPath.trim() !== "" ? moveNewPath.trim() + (moveNewTitle.trim() !== "" ? " — " + moveNewTitle.trim() : "") : tr("panel.moveNewPathLabel") : moveWorkspaceRecord !== void 0 ? workspaceChoiceLabel(moveWorkspaceRecord, catalog.workspaces) : tr("panel.moveTargetPlaceholder");
			const compressModeText = compressMode === "compact" ? tr("panel.modeCompact") : tr("panel.modeCompressed");
			const moveModeCard = (value, titleKey) => h("label", { className: moveMode === value ? styles.modeCard + " " + styles.modeCardActive : styles.modeCard }, h("input", {
				type: "radio",
				name: "session-kit-move-mode",
				value,
				checked: moveMode === value,
				disabled: busy !== "" || value === "regroup" && firstMoveWorkspaceId === "",
				onChange: () => {
					setMoveMode(value);
					setMoveUnderstood(false);
					if (value === "regroup") {
						setMoveTargetKind("existing");
						if (moveTarget === "" && firstMoveWorkspaceId !== "") setMoveTarget(firstMoveWorkspaceId);
					}
				}
			}), h("span", { className: styles.modeCardText }, h("span", { className: styles.modeCardTitle }, tr(titleKey))));
			const moveTargetSelect = h("div", { className: styles.fieldColumn }, h("label", {
				className: styles.fieldLabel,
				htmlFor: "session-kit-move-target"
			}, tr(moveRegroup ? "panel.moveTargetLabelRegroup" : "panel.moveTargetLabel")), h("select", {
				id: "session-kit-move-target",
				className: styles.select,
				value: moveTarget,
				disabled: busy !== "",
				onChange: (event) => {
					setMoveTarget(event.target.value);
					setMoveUnderstood(false);
				}
			}, h("option", { value: "" }, tr("panel.moveTargetPlaceholder")), ...workspaceOptions));
			const moveTargetChooser = moveTargetKind === "existing" ? moveTargetSelect : h("div", { className: styles.fieldColumn }, h("label", {
				className: styles.fieldLabel,
				htmlFor: "session-kit-move-new-path"
			}, tr("panel.moveNewPathLabel")), h("input", {
				id: "session-kit-move-new-path",
				type: "text",
				className: styles.search,
				value: moveNewPath,
				placeholder: tr("panel.moveNewPathPlaceholder"),
				disabled: busy !== "",
				onChange: (event) => setMoveNewPath(event.target.value)
			}), h("label", {
				className: styles.fieldLabel,
				htmlFor: "session-kit-move-new-title"
			}, tr("panel.moveNewTitleLabel")), h("input", {
				id: "session-kit-move-new-title",
				type: "text",
				className: styles.search,
				value: moveNewTitle,
				placeholder: tr("panel.moveNewTitlePlaceholder"),
				disabled: busy !== "",
				onChange: (event) => setMoveNewTitle(event.target.value)
			}), h("p", { className: styles.modeHint }, tr("panel.moveNewWorkspaceHint")), moveNewPath.trim() !== "" && !movePathValid ? h("p", { className: styles.fieldError }, tr("panel.moveTargetInvalid")) : null);
			const moveTargetKindChooser = h("div", {
				className: styles.modeGrid,
				role: "radiogroup",
				"aria-label": tr("panel.moveTargetLabel")
			}, h("label", { className: moveTargetKind === "existing" ? styles.modeCard + " " + styles.modeCardActive : styles.modeCard }, h("input", {
				type: "radio",
				name: "session-kit-move-kind",
				value: "existing",
				checked: moveTargetKind === "existing",
				disabled: busy !== "" || firstMoveWorkspaceId === "",
				onChange: () => {
					setMoveTargetKind("existing");
					setMoveUnderstood(false);
				}
			}), h("span", { className: styles.modeCardText }, h("span", { className: styles.modeCardTitle }, tr("panel.moveExistingTarget")))), h("label", { className: moveTargetKind === "new" ? styles.modeCard + " " + styles.modeCardActive : styles.modeCard }, h("input", {
				type: "radio",
				name: "session-kit-move-kind",
				value: "new",
				checked: moveTargetKind === "new",
				disabled: busy !== "",
				onChange: () => {
					setMoveTargetKind("new");
					setMoveUnderstood(false);
				}
			}), h("span", { className: styles.modeCardText }, h("span", { className: styles.modeCardTitle }, tr("panel.moveNewTarget")))));
			const moveDialog = moveRequest === null ? null : moveRequest.stage === "configure" ? confirmDialogNode({
				tr,
				title: tr("panel.moveTitle"),
				body: tr(moveRegroup ? "panel.moveBodyRegroup" : "panel.moveBody", { count: moveRequest.sessionIds.length }),
				items: moveRequest.items,
				control: h("div", { className: styles.fieldColumn }, h("div", {
					className: styles.modeGrid,
					role: "radiogroup",
					"aria-label": tr("panel.moveModeLabel")
				}, moveModeCard("regroup", "panel.moveModeRegroup"), moveModeCard("copy", "panel.moveModeCopy")), moveRegroup ? moveTargetSelect : h("div", { className: styles.fieldColumn }, moveTargetKindChooser, moveTargetChooser), h("p", { className: styles.modeHint }, tr("panel.moveTargetSummary", { target: moveTargetLabel })), h("p", { className: styles.modeHint }, tr(moveRegroup ? "panel.moveRegroupHint" : "panel.moveCopyHint"))),
				details: linesNode([tr(moveRegroup ? "panel.moveRegroupSourceSummary" : "panel.moveSourceSummary", { count: moveRequest.sessionIds.length }), tr(moveRegroup ? "panel.moveRegroupNote" : "panel.moveNote")]),
				note: "",
				confirmRole: "primary",
				confirmLabel: tr("panel.continue"),
				busyLabel: tr("panel.continue"),
				busy: busy !== "",
				confirmDisabled: !moveTargetValid,
				onCancel: () => setMoveRequest(null),
				onConfirm: () => {
					if (!moveTargetValid) return;
					setMoveRequest({
						...moveRequest,
						stage: "confirm"
					});
				}
			}) : confirmDialogNode({
				tr,
				title: tr(moveRegroup ? "panel.moveRegroupConfirmTitle" : "panel.moveConfirmTitle"),
				body: tr(moveRegroup ? "panel.moveRegroupConfirmBody" : "panel.moveConfirmBody", { count: moveRequest.sessionIds.length }),
				items: moveRequest.items,
				control: h("div", { className: styles.fieldColumn }, h("p", { className: styles.modeHint }, tr("panel.moveTargetSummary", { target: moveTargetLabel })), moveRegroup ? null : h("label", { className: styles.checkRow }, h("input", {
					type: "checkbox",
					checked: moveUnderstood,
					disabled: busy !== "",
					onChange: (event) => setMoveUnderstood(event.target.checked)
				}), h("span", { className: styles.checkText }, tr("panel.moveAcknowledge")))),
				details: linesNode([tr(moveRegroup ? "panel.moveRegroupNote" : "panel.moveNote")]),
				note: "",
				danger: !moveRegroup,
				confirmRole: moveRegroup ? "primary" : "danger",
				confirmLabel: tr(moveRegroup ? "panel.moveConfirmRegroup" : "panel.moveConfirm"),
				busyLabel: tr("panel.moveBusy"),
				busy: busy !== "",
				busyAction: busy === "move",
				confirmDisabled: moveRegroup ? false : !moveUnderstood,
				onCancel: () => setMoveRequest(null),
				onConfirm: () => {
					const target = moveRegroup ? {
						mode: "regroup",
						kind: "existing",
						workspaceId: moveTarget
					} : {
						mode: "copy",
						...moveTargetKind === "new" ? {
							kind: "new",
							path: moveNewPath.trim(),
							title: moveNewTitle.trim()
						} : {
							kind: "existing",
							workspaceId: moveTarget
						}
					};
					runMove(moveRequest.sessionIds, target);
				}
			});
			const compressDialog = compressRequest === null ? null : compressRequest.stage === "configure" ? confirmDialogNode({
				tr,
				title: tr("panel.compressTitle"),
				body: tr("panel.compressBody", { count: compressRequest.sessionIds.length }),
				items: compressRequest.items,
				control: h("div", { className: styles.fieldColumn }, h("div", {
					className: styles.modeGrid,
					role: "radiogroup",
					"aria-label": tr("panel.compressModeLabel")
				}, h("label", { className: compressMode === "compact" ? styles.modeCard + " " + styles.modeCardActive : styles.modeCard }, h("input", {
					type: "radio",
					name: "session-kit-compress-mode",
					value: "compact",
					checked: compressMode === "compact",
					disabled: busy !== "",
					onChange: () => setCompressMode("compact")
				}), h("span", { className: styles.modeCardText }, h("span", { className: styles.modeCardTitle }, tr("panel.modeCompact")), h("span", { className: styles.modeHint }, tr("panel.compressModeCompactHint")))), h("label", { className: compressMode === "compressed" ? styles.modeCard + " " + styles.modeCardActive : styles.modeCard }, h("input", {
					type: "radio",
					name: "session-kit-compress-mode",
					value: "compressed",
					checked: compressMode === "compressed",
					disabled: busy !== "",
					onChange: () => setCompressMode("compressed")
				}), h("span", { className: styles.modeCardText }, h("span", { className: styles.modeCardTitle }, tr("panel.modeCompressed")), h("span", { className: styles.modeHint }, tr("panel.compressModeCompressedHint"))))), h("p", { className: styles.modeHint }, tr("panel.compressConsequence", { mode: compressModeText }))),
				details: linesNode([tr("panel.compressSourceSummary", { count: compressRequest.sessionIds.length })]),
				note: "",
				confirmRole: "primary",
				confirmLabel: tr("panel.continue"),
				busyLabel: tr("panel.continue"),
				busy: busy !== "",
				onCancel: () => setCompressRequest(null),
				onConfirm: () => setCompressRequest({
					...compressRequest,
					stage: "confirm"
				})
			}) : confirmDialogNode({
				tr,
				title: tr("panel.compressConfirmTitle"),
				body: tr("panel.compressConfirmBody", {
					count: compressRequest.sessionIds.length,
					mode: compressModeText
				}),
				items: compressRequest.items,
				control: h("div", { className: styles.fieldColumn }, h("p", { className: styles.modeHint }, tr("panel.compressConsequence", { mode: compressModeText })), h("label", { className: styles.checkRow }, h("input", {
					type: "checkbox",
					checked: compressUnderstood,
					disabled: busy !== "",
					onChange: (event) => setCompressUnderstood(event.target.checked)
				}), h("span", { className: styles.checkText }, tr("panel.compressAcknowledge")))),
				note: "",
				danger: true,
				confirmRole: "danger",
				confirmLabel: tr("panel.compressConfirm"),
				busyLabel: tr("panel.compressBusy"),
				busy: busy !== "",
				busyAction: busy === "compress",
				confirmDisabled: !compressUnderstood,
				onCancel: () => setCompressRequest(null),
				onConfirm: () => {
					runCompress(compressRequest.sessionIds, compressMode);
				}
			});
			const trashDialog = trashConfirm === null ? null : confirmDialogNode({
				tr,
				title: tr("panel.trashPurgeTitle"),
				body: tr("panel.trashPurgeBody", {
					count: trashConfirm.operationIds.length,
					size: formatBytes(trashConfirm.bytes)
				}),
				items: trashConfirm.operationIds,
				danger: true,
				confirmRole: "danger",
				confirmLabel: tr("panel.trashPurgeConfirm"),
				busyLabel: tr("panel.trashPurging"),
				busy: trashBusy !== "",
				busyAction: trashBusy === "purge",
				onCancel: () => setTrashConfirm(null),
				onConfirm: () => {
					confirmTrashPurgeAction();
				}
			});
			const workspaceArchiveDialog = workspaceArchiveConfirm === null ? null : confirmDialogNode({
				tr,
				title: tr("panel.workspaceArchiveTitle"),
				body: tr("panel.workspaceArchiveBody", {
					title: workspaceArchiveConfirm.title,
					count: workspaceArchiveConfirm.sessionCount
				}),
				items: workspaceArchiveConfirm.folders,
				note: tr("panel.workspaceArchiveNote"),
				confirmRole: "primary",
				confirmLabel: tr("panel.workspaceArchiveConfirm"),
				busyLabel: tr("panel.workspaceArchiveBusy"),
				busy: workspaceArchiveBusy !== "",
				busyAction: workspaceArchiveBusy === `archive:${workspaceArchiveConfirm.workspaceId}`,
				onCancel: () => setWorkspaceArchiveConfirm(null),
				onConfirm: () => {
					runArchiveWorkspace(workspaceArchiveConfirm.workspaceId);
				}
			});
			return h("div", { className: styles.page }, h("div", { className: styles.content }, header, statsRow, noticeCard, mainGrid, h("p", { className: styles.footnote }, tr("panel.importHint"))), confirmDialog, filesDialog, migrateDialog, moveDialog, compressDialog, trashDialog, workspaceArchiveDialog);
		}
		/** Read and normalize the workspace/session catalog. */
		/** Read-only dangling attachment reference report from the Host. */
		async function loadAttachmentReport() {
			const payload = await requestJson("/attachment-report?limit=300");
			if (payload === null || typeof payload !== "object") throw new Error("附件报告响应无效");
			return {
				scannedSessions: pickNumber(payload.scannedSessions),
				sessionTotal: pickNumber(payload.sessionTotal),
				totalReferences: pickNumber(payload.totalReferences),
				missing: Array.isArray(payload.missing) ? payload.missing.filter((entry) => entry !== null && typeof entry === "object") : [],
				unverifiable: pickNumber(payload.unverifiable),
				truncated: payload.truncated === true,
				warnings: Array.isArray(payload.warnings) ? payload.warnings.map(String) : []
			};
		}
		async function loadCatalog() {
			return normalizeCatalog(await requestJson("/list"));
		}
		/** Upload one archive to the Host and return the normalized result. */
		async function importSelection(file, hints) {
			const params = new URLSearchParams();
			const filename = hints !== null && typeof hints === "object" ? pickString(hints.filename) : "";
			const cwd = hints !== null && typeof hints === "object" ? pickString(hints.cwd) : "";
			const workspaceId = hints !== null && typeof hints === "object" ? pickString(hints.workspaceId) : "";
			const restoreWorkspaceFiles = hints !== null && typeof hints === "object" && hints.restoreWorkspaceFiles === true;
			const skipDuplicates = hints !== null && typeof hints === "object" && hints.skipDuplicates === true;
			if (filename !== "") params.set("filename", filename);
			if (cwd !== "") params.set("cwd", cwd);
			if (workspaceId !== "") params.set("workspaceId", workspaceId);
			params.set("restoreWorkspaceFiles", restoreWorkspaceFiles ? "1" : "0");
			if (skipDuplicates) params.set("skipDuplicates", "1");
			const query = params.toString();
			const response = await fetch(hostUrl(query === "" ? "/import" : `/import?${query}`), {
				method: "POST",
				headers: {
					"content-type": "application/octet-stream",
					accept: "application/json"
				},
				body: file
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return normalizeImportPayload(payload);
		}
		/** Import one DeepSeek share link/id as a new session. */
		async function importShareFromHost(input, options) {
			const requestBody = { input };
			if (options !== null && typeof options === "object") {
				const workspaceId = typeof options.workspaceId === "string" ? options.workspaceId.trim() : "";
				const cwd = typeof options.cwd === "string" ? options.cwd.trim() : "";
				const title = typeof options.title === "string" ? options.title.trim() : "";
				if (workspaceId !== "") requestBody.workspaceId = workspaceId;
				else if (cwd !== "") requestBody.cwd = cwd;
				if (title !== "") requestBody.title = title;
			}
			const response = await fetch(hostUrl("/import-share"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify(requestBody)
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return normalizeShareImport(payload);
		}
		/** Request one export archive and return its bytes plus headers. */
		async function exportSelection(request) {
			const response = await fetch(hostUrl("/export"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/zip"
				},
				body: JSON.stringify({
					sessionIds: request.sessionIds,
					mode: request.mode,
					includeAttachments: request.includeAttachments === true,
					includeWorkspaceFiles: request.includeWorkspaceFiles === true,
					includeSubagents: request.includeSubagents === true
				})
			});
			if (!response.ok) throw requestFailure(await jsonBody(response), response.status);
			const blob = await response.blob();
			const filename = filenameOf(response);
			return {
				blob,
				filename: filename === "" ? "session-kit-export.zip" : filename,
				warnings: warningsOf(response)
			};
		}
		/** Request a whole-workspace backup archive and return its bytes plus headers. */
		async function exportWorkspace(request) {
			const response = await fetch(hostUrl("/export-workspace"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/zip"
				},
				body: JSON.stringify({
					workspaceId: request.workspaceId,
					mode: request.mode,
					includeAttachments: request.includeAttachments === true
				})
			});
			if (!response.ok) throw requestFailure(await jsonBody(response), response.status);
			const blob = await response.blob();
			const filename = filenameOf(response);
			return {
				blob,
				filename: filename === "" ? "session-kit-workspace-backup.zip" : filename,
				warnings: warningsOf(response)
			};
		}
		/** Run one archive/unarchive/delete batch against the Host. */
		async function manageSelection(action, sessionIds, options) {
			if (action !== "archive" && action !== "unarchive" && action !== "delete") throw new Error(`session-kit: unsupported action ${String(action)}`);
			const requestBody = { sessionIds };
			if (action === "delete") {
				requestBody.confirm = true;
				if (options !== void 0 && options !== null && options.permanent === true) requestBody.permanent = true;
				if (options !== void 0 && options !== null && options.removeFiles === true) {
					requestBody.removeFiles = true;
					requestBody.selectedFiles = Array.isArray(options.selectedFiles) ? options.selectedFiles.filter((path) => typeof path === "string") : [];
				}
			}
			const response = await fetch(hostUrl(`/${action}`), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify(requestBody)
			});
			const payload = await jsonBody(response);
			const data = payload !== null && typeof payload === "object" && payload.data !== null && typeof payload.data === "object" && !Array.isArray(payload.data) ? payload.data : payload;
			if (data !== null && typeof data === "object" && Array.isArray(data.results)) return normalizeManagePayload(payload, sessionIds);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return normalizeManagePayload(payload, sessionIds);
		}
		/** Normalize one workspace archive row. */
		function normalizeWorkspaceArchive(raw) {
			const record = raw !== null && typeof raw === "object" ? raw : {};
			const workspace = record.workspace !== null && typeof record.workspace === "object" ? record.workspace : {};
			return {
				archiveId: pickString(record.archiveId),
				archivedAt: pickString(record.archivedAt),
				workspace: {
					workspaceId: pickString(workspace.workspaceId ?? workspace.id),
					title: pickString(workspace.title),
					path: pickString(workspace.path),
					folders: Array.isArray(workspace.resources) ? workspace.resources.map((resource) => resource !== null && typeof resource === "object" ? pickString(resource.path) : "").filter((path) => path !== "") : []
				},
				sessionCount: pickNumber(record.sessionCount),
				preArchivedCount: pickNumber(record.preArchivedCount),
				pinnedCount: pickNumber(record.pinnedCount),
				status: pickString(record.status) === "partial" ? "partial" : "ready",
				restoredAt: pickString(record.restoredAt),
				pendingSessionIds: Array.isArray(record.pendingSessionIds) ? record.pendingSessionIds.filter((id) => typeof id === "string") : [],
				pendingResourcePaths: Array.isArray(record.pendingResourcePaths) ? record.pendingResourcePaths.filter((path) => typeof path === "string") : [],
				warnings: Array.isArray(record.warnings) ? record.warnings.filter((line) => typeof line === "string") : []
			};
		}
		/** Normalize the workspace archive listing payload. */
		function normalizeWorkspaceArchiveList(payload) {
			const root = payload !== null && typeof payload === "object" ? payload : {};
			return {
				archiveRoot: pickString(root.archiveRoot),
				archives: (Array.isArray(root.archives) ? root.archives : []).map(normalizeWorkspaceArchive).filter((archive) => archive.archiveId !== ""),
				warnings: Array.isArray(root.warnings) ? root.warnings.filter((line) => typeof line === "string") : []
			};
		}
		/** Read the whole-workspace archive records (`GET /session-kit/workspace-archives`). */
		async function loadWorkspaceArchives() {
			return normalizeWorkspaceArchiveList(await requestJson("/workspace-archives"));
		}
		/** Archive one whole workspace after the user confirmed. */
		async function archiveWorkspaceOnHost(workspaceId) {
			const response = await fetch(hostUrl("/workspace-archive"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify({
					workspaceId,
					confirm: true
				})
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return {
				archive: normalizeWorkspaceArchive(payload.archive),
				archivedCount: pickNumber(payload.archivedCount),
				alreadyArchivedCount: pickNumber(payload.alreadyArchivedCount),
				workspaceRemoved: payload.workspaceRemoved === true
			};
		}
		/** Restore one whole workspace from its archive record. */
		async function restoreWorkspaceOnHost(archiveId) {
			const response = await fetch(hostUrl("/workspace-restore"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify({ archiveId })
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			const workspace = payload.workspace !== null && typeof payload.workspace === "object" ? payload.workspace : {};
			return {
				archiveId: pickString(payload.archiveId),
				workspace: {
					workspaceId: pickString(workspace.workspaceId ?? workspace.id),
					title: pickString(workspace.title),
					path: pickString(workspace.path),
					reused: workspace.reused === true
				},
				restored: Array.isArray(payload.restored) ? payload.restored.filter((id) => typeof id === "string") : [],
				skipped: Array.isArray(payload.skipped) ? payload.skipped.filter((entry) => entry !== null && typeof entry === "object") : [],
				warnings: Array.isArray(payload.warnings) ? payload.warnings.filter((line) => typeof line === "string") : [],
				completed: payload.completed !== false,
				pendingSessionIds: Array.isArray(payload.pendingSessionIds) ? payload.pendingSessionIds.filter((id) => typeof id === "string") : [],
				pendingResourcePaths: Array.isArray(payload.pendingResourcePaths) ? payload.pendingResourcePaths.filter((path) => typeof path === "string") : []
			};
		}
		/** Read the trash inventory (`GET /session-kit/trash`). */
		async function loadTrashInventory() {
			const response = await fetch(hostUrl("/trash"), { headers: { accept: "application/json" } });
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return {
				trashRoot: pickString(payload.trashRoot),
				operations: Array.isArray(payload.operations) ? payload.operations.filter((operation) => operation !== null && typeof operation === "object" && typeof operation.operationId === "string") : [],
				warnings: Array.isArray(payload.warnings) ? payload.warnings.filter((line) => typeof line === "string") : []
			};
		}
		/** Restore one trash operation, optionally a subset of its sessions. */
		async function restoreTrashBatch(operationId, sessionIds) {
			const requestBody = { operationId };
			if (Array.isArray(sessionIds) && sessionIds.length > 0) requestBody.sessionIds = sessionIds;
			const response = await fetch(hostUrl("/trash-restore"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify(requestBody)
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return {
				restored: Array.isArray(payload.restored) ? payload.restored : [],
				skipped: Array.isArray(payload.skipped) ? payload.skipped : [],
				warnings: Array.isArray(payload.warnings) ? payload.warnings.filter((line) => typeof line === "string") : []
			};
		}
		/** Permanently erase the given trash operations after the caller confirmed. */
		async function purgeTrashBatch(operationIds) {
			const response = await fetch(hostUrl("/trash-purge"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify({
					operationIds,
					confirm: true
				})
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return {
				removed: Array.isArray(payload.removed) ? payload.removed : [],
				freedBytes: pickNumber(payload.freedBytes),
				warnings: Array.isArray(payload.warnings) ? payload.warnings.filter((line) => typeof line === "string") : []
			};
		}
		/** Preview the workspace files the Host would move for the given sessions. */
		async function previewSessionFiles(sessionIds) {
			const response = await fetch(hostUrl("/session-files"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify({ sessionIds })
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return normalizeFilePreview(payload);
		}
		/** Load storage details (size/format/archived) for the given sessions. */
		async function loadSessionDetails(sessionIds) {
			const response = await fetch(hostUrl("/session-detail"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify({ sessionIds })
			});
			const payload = await jsonBody(response);
			const data = payload !== null && typeof payload === "object" && payload.data !== null && typeof payload.data === "object" && !Array.isArray(payload.data) ? payload.data : payload;
			if (data !== null && typeof data === "object" && Array.isArray(data.sessions)) return normalizeSessionDetails(payload);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return normalizeSessionDetails(payload);
		}
		/** Upgrade legacy sessions through the Host's official migration route. */
		async function migrateSelection(sessionIds) {
			const response = await fetch(hostUrl("/migrate"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify({
					sessionIds,
					confirm: true
				})
			});
			const payload = await jsonBody(response);
			const data = payload !== null && typeof payload === "object" && payload.data !== null && typeof payload.data === "object" && !Array.isArray(payload.data) ? payload.data : payload;
			if (data !== null && typeof data === "object" && Array.isArray(data.results)) return normalizeMigratePayload(payload, sessionIds);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return normalizeMigratePayload(payload, sessionIds);
		}
		/**
		* Copy sessions into a workspace through the Host's copy-then-trash route.
		* @param {{kind: 'existing' | 'new', workspaceId?: string, path?: string, title?: string}} target destination workspace or a new workspace path
		* @param {string[]} sessionIds source session ids
		* @returns {Promise<object>} the Host payload (`moved`, `skipped`, `warnings`)
		*/
		async function moveToWorkspace(target, sessionIds) {
			const requestBody = {
				sessionIds,
				confirm: true,
				mode: target.mode === "regroup" ? "regroup" : "copy"
			};
			if (target.kind === "new") {
				requestBody.newWorkspacePath = target.path;
				if (typeof target.title === "string" && target.title.trim() !== "") requestBody.newWorkspaceTitle = target.title.trim();
			} else requestBody.workspaceId = target.workspaceId;
			const response = await fetch(hostUrl("/move"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify(requestBody)
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return payload;
		}
		/**
		* Create compressed copies of sessions through the Host's copy-then-trash route.
		* @param {'compact' | 'compressed'} mode compression mode
		* @param {string[]} sessionIds source session ids
		* @returns {Promise<object>} the Host payload (`compressed`, `skipped`, `warnings`)
		*/
		async function compressSessionsOnHost(mode, sessionIds) {
			const response = await fetch(hostUrl("/compress"), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify({
					sessionIds,
					mode,
					confirm: true
				})
			});
			const payload = await jsonBody(response);
			if (!response.ok || payload === null || typeof payload !== "object" || payload.ok !== true) throw requestFailure(payload, response.status);
			return payload;
		}
		/** Refresh the client session catalog after an import. */
		async function refreshSessionList(ctx) {
			try {
				const sessions = ctx.get("sessions");
				if (sessions !== void 0 && sessions !== null && typeof sessions.refresh === "function") await sessions.refresh();
			} catch (error) {
				console.warn("session-kit: session list refresh failed:", error);
			}
		}
		/**
		* Default working directory and workspace for an import.
		*
		* DSH 0.4 keeps the current selection behind a private UiWorkspace field, so
		* this plugin uses only the public Workspace list. The import dialog's
		* explicit workspace choice is passed separately and always wins; this is only
		* the fallback when the caller did not choose one.
		*/
		function importTargetOf(ctx) {
			try {
				const workspaceList = ctx.get("workspaces")?.list?.getSnapshot?.();
				const first = (Array.isArray(workspaceList?.items) ? workspaceList.items : []).find((item) => typeof item.path === "string" && item.path !== "");
				return first === void 0 ? {} : {
					cwd: first.path,
					workspaceId: first.workspaceId
				};
			} catch {
				return {};
			}
		}
		/** Cordis client services this plugin cannot work without. */
		const inject = ["slots", "locale"];
		/**
		* Client plugin body: dictionaries, the session-management main panel, and
		* the sidebar row that opens it.
		* @param {object} ctx - client root context.
		*/
		function apply(ctx) {
			try {
				ctx.effect(() => ctx.locale.register(NS, {
					zh,
					en
				}), "session-kit: dictionaries");
			} catch (error) {
				console.warn("session-kit: dictionary registration failed:", error);
			}
			try {
				ctx.slots.inject("main", () => ctx.slots.register({
					name: "main",
					key: PANEL_ID,
					locale: NS,
					inject: () => ({
						loadCatalog: () => loadCatalog(),
						searchSessions: (query, signal) => {
							try {
								return ctx.get("sessions")?.search?.(query, signal) ?? Promise.resolve(null);
							} catch {
								return Promise.resolve(null);
							}
						},
						exportSelection: (request) => exportSelection(request),
						exportWorkspace: (request) => exportWorkspace(request),
						importSelection: (file, hints) => importSelection(file, hints),
						importShare: (input, options) => importShareFromHost(input, options),
						manageSessions: (action, sessionIds, options) => manageSelection(action, sessionIds, options),
						previewSessionFiles: (sessionIds) => previewSessionFiles(sessionIds),
						loadSessionDetails: (sessionIds) => loadSessionDetails(sessionIds),
						migrateSessions: (sessionIds) => migrateSelection(sessionIds),
						moveSessions: (target, sessionIds) => moveToWorkspace(target, sessionIds),
						compressSessions: (mode, sessionIds) => compressSessionsOnHost(mode, sessionIds),
						loadTrash: () => loadTrashInventory(),
						restoreTrash: (operationId, sessionIds) => restoreTrashBatch(operationId, sessionIds),
						purgeTrash: (operationIds) => purgeTrashBatch(operationIds),
						checkAttachments: () => loadAttachmentReport(),
						loadWorkspaceArchives: () => loadWorkspaceArchives(),
						archiveWorkspace: (workspaceId) => archiveWorkspaceOnHost(workspaceId),
						restoreWorkspace: (archiveId) => restoreWorkspaceOnHost(archiveId),
						refreshSessions: () => refreshSessionList(ctx),
						targetOf: () => importTargetOf(ctx)
					})
				}, SessionKitPanel));
			} catch (error) {
				console.warn("session-kit: main panel registration failed:", error);
			}
			try {
				const t = typeof ctx.locale?.bind === "function" ? ctx.locale.bind(NS) : fallbackTranslate;
				ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
					name: "sidebar.panellist",
					id: PANEL_ID,
					order: 6,
					locale: NS,
					label: () => t("panel.title")
				}, SessionKitIcon));
			} catch (error) {
				console.warn("session-kit: sidebar row registration failed:", error);
			}
		}
		const name = NS;
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map