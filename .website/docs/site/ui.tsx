import { Root, Layout } from "./ui/root.js";
export { Root, Layout };
import { Header } from "./ui/header.js";
export { Header, Navigation, MobileNavigation };
import { Navigation, MobileNavigation, SearchDialog, TableOfContents, Page, CodeBlock, ApiTable, Demo } from "./ui/deferred.js";
import PageLoading from "./ui/page-loading.js";
import { PageError, NotFound } from "./ui/document-state.js";
export { SearchDialog, TableOfContents, Page, CodeBlock, ApiTable, Demo, PageLoading, PageError, NotFound };

import { defineDocsUI } from "@crab-dev/wake/docs";

import "./siteStyles.js";

import "./documentStyles.js";

import "./designStyles.js";

export default defineDocsUI({
    Root,
    Layout,
    Header,
    Navigation,
    MobileNavigation,
    SearchDialog,
    TableOfContents,
    Page,
    CodeBlock,
    ApiTable,
    Demo,
    PageLoading,
    PageError,
    NotFound,
});
