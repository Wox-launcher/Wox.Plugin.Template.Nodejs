import { ActionContext, Context, Plugin, PluginInitParams, PublicAPI, Query, QueryResponse, RestoreQueryResultRequest, Result } from "@wox-launcher/wox-plugin"

const OPEN_ICON = {
  ImageType: "svg",
  ImageData:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--wox-theme-icon-color)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5l-9 9"/><path d="M13 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-7"/></svg>'
} as const

let api: PublicAPI

function buildExampleResult(search: string): Result {
  return {
    IdentityKey: `hello-world:${search}`,
    Title: "Hello World " + search,
    SubTitle: "This is a subtitle",
    Icon: {
      ImageType: "relative",
      ImageData: "images/app.svg"
    },
    Preview: {
      PreviewType: "text",
      PreviewData: "This is a preview",
      PreviewProperties: {
        Property1: "Hello World",
        Property2: "This is a property"
      }
    },
    Tails: [
      {
        Type: "text",
        Text: "This is a tail"
      }
    ],
    // Mark durable results restorable for Homepage, Result Hotkeys, and Result Aliases.
    // Omit Restore for transient prompts, loading states, or error rows.
    Restore: {
      Data: {
        search
      }
    },
    Actions: [
      {
        Name: "Open",
        Icon: OPEN_ICON,
        ContextData: {
          search
        },
        Action: async (actionCtx: Context, actionContext: ActionContext) => {
          await api.Log(actionCtx, "Info", `Open action executed with search: ${actionContext.ContextData.search}`)
          await api.Notify(actionCtx, `You searched for: ${actionContext.ContextData.search}`)
        }
      }
    ]
  }
}

export const plugin: Plugin = {
  init: async (ctx: Context, initParams: PluginInitParams) => {
    api = initParams.API
    await api.Log(ctx, "Info", "Init finished")
  },

  query: async (_ctx: Context, query: Query): Promise<QueryResponse> => {
    return { Results: [buildExampleResult(query.Search)] }
  },

  // Reconstruct a restorable result from its saved snapshot outside the original query.
  // Return null if the item no longer exists, or throw an error for transient failures.
  restoreQueryResult: async (_ctx: Context, request: RestoreQueryResultRequest): Promise<Result | null> => {
    return buildExampleResult(request.Data.search ?? "")
  }
}
