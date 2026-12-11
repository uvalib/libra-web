import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'

// https://vite.dev/config/
export default defineConfig({
   plugins: [
     vue(),ui({
         ui: {
            accordion: {
               slots: {
                  trigger: "rounded-none bg-brand-grey-200 p-2 border-1 border-brand-grey-100 flex justify-between text-lg font-semibold",
                  body: "rounded-none border-1 border-brand-grey-100 border-t-0 p-4 ",
               }
            },
            button: {
               default: {
                  class: "cursor-pointer"
               },
               slots: {
                  base: "disabled:opacity-40 justify-center! hover:no-underline!",
               },
               compoundVariants: [
                  {
                     color: "primary",
                     variant: "solid",
                     class: "text-white focus:outline-offset-2",
                  },
                  {
                     color: "secondary",
                     variant: "solid",
                     class: "border text-black border-brand-grey-100 hover:bg-gray-200 focus:outline-offset-2 focus:outline-brand-grey-100",
                  },
                  {
                     color: "warning",
                     variant: "solid",
                     class: "border text-white bg-brand-orange-A border-brand-orange-B hover:no-underline! hover:bg-brand-orange focus:outline-1! focus:outline-offset-2 focus:outline-white",
                  },
                  {
                     color: "error",
                     variant: "solid",
                     class: "text-white focus:outline-offset-2",
                  },
                  {
                     color: "neutral",
                     variant: "outline",
                     class: "bg-brand-grey-300 hover:bg-brand-grey-200 ring-brand-grey-100 focus:outline-offset-2 disabled:bg-brand-grey-200 disabled:text-brand-grey",
                  },
                  {
                     color: "neutral",
                     variant: "ghost",
                     class: "hover:bg-brand-blue-alt-300 focus:outline-offset-2 focus:outline-brand-grey-100 disabled:bg-brand-grey-200 disabled:text-brand-grey",
                  },
               ],
            },
            card: {
               slots: {
                  body: 'h-full',
                  header: 'sm:px-2 px-2 py-2',
               },
               variants: {
                  variant: {
                     outline: {
                        header: 'bg-brand-grey-200'
                     },
                     subtle: {
                        root: 'rounded-sm',
                        header: 'bg-brand-grey-300',
                        body: 'bg-white',
                     },
                  }
               }
            },
            checkbox: {
               slots: {
                  label: "pl-2",
                  base: "hover:bg-brand-blue-alt-300 bg-white cursor-pointer! disabled:opacity-40 disabled:bg-brand-grey-100 disabled:cursor-not-allowed!"
               },
               variants: {
                  color: {
                     primary: {
                        base: "focus:outline-offset-3"
                     }
                  }
               }
            },
            dropdownMenu: {
               slots: {
                  item: "hover:bg-brand-blue-alt-300 rounded-md",
                  label: 'bg-brand-blue-alt rounded-t-sm text-white',
               }
            },
            fieldGroup: {
               base: 'w-full',
            },
            formField: {
               base: 'w-full',
               slots: { 
                  label: 'font-bold' 
               },
               variants: {
                  size: {
                     sm: {
                        root: 'text-sm'
                     },
                     md: {
                        root: 'text-md'
                     },
                     lg: {
                        root: 'text-lg'
                     },
                  }
               }
            },
            header: {
               slots: {
                  root: "bg-brand-blue h-auto",                // h-auto needed to make header height include bottom slot
                  container: "sm:px-2 lg:px-4 p-2 max-w-full", // by default it wanst to make narrow content, force full width 
                  title: "hover:bg-brand-blue-alt",
                  right: "items-start",
                  toggle: "text-white hover:bg-brand-blue-alt hover:text-white active:bg-brand-blue-alt aria-expanded:bg-brand-blue-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                  overlay: "bg-brand-grey/70 z-60",      // overlay hamburger menu overlay; z to make it above header
                  content: "bg-white divide-y-0 ring-0 sm:ring-0 sm:max-w-xs z-60 h-fit rounded-l-md border-b border-brand-blue"   // this is the ovelay background   
               },
            },
            input: {
               slots: {
                  base: '!border-none !ring-brand-grey-100 focus:outline-offset-2 focus:outline-brand-grey-100'
               },
               variants: {
                  fieldGroup: {
                     horizontal: {
                        base: '!rounded-e-none'
                     },
                  }
               }
            },
            inputDate: {
               base: '!border-none !ring-brand-grey-100',
               compoundVariants: [
                  {
                     color: 'primary',
                     variant: [
                        'outline',
                        'subtle'
                     ],
                     class: 'outline-brand-grey-100 has-focus-visible:outline-offset-2 has-focus-visible:ring-brand-grey-100'
                  },
               ]
            },
            inputNumber: {
               slots: {
                  base: '!border-none !ring-brand-grey-100 focus:outline-offset-2 focus:outline-brand-blue-alt-100'
               }
            },
            link: {
               base: 'cursor-pointer !text-brand-blue-alt-A rounded-md hover:bg-brand-blue-alt-400 py-1 px-2 focus:outline-offset-1 focus:outline-brand-grey-100',
            },
            listbox: {
               slots: {
                  item: [ // the items style is an ARRY and teh second elemsnt defaults to transition animattion. just override stuff at idx 0
                     'data-highlighted:not-data-disabled:before:bg-brand-blue-alt-300',
                  ],
               }
            },
            modal: {
               rounded: 'rounded-sm',
               slots: {
                  header: "bg-brand-teal-200 flex items-center gap-0 p-2.5 sm:px-2.5 min-h-0",
                  content: "outline-brand-grey outline-1 z-100",
                  close: 'absolute top-1.5 end-1.5 rounded-full text-black hover:bg-brand-teal-100',
                  footer: "justify-end sm:px-4 p-4 pt-0",
                  body: "border-0 p-4",
                  overlay: "!bg-brand-grey/70 z-100" // the /70 sets opacity
               }
            },
            navigationMenu: {
               slots: {
                  link: "rounded-lg hover:no-underline focus-visible:before:outline-brand-blue-alt-200 focus-visible:before:outline-1 hover:bg-brand-blue-alt",
                  linkLabel: "text-white",
                  linkLeadingIcon: "!text-white",
                  linkTrailingIcon: "!text-white",
                  childLink: "rounded-lg hover:no-underline focus-visible:before:outline-brand-blue-alt focus-visible:before:outline-1 hover:bg-brand-blue-alt-300",
               },
               variants: {
                  active: {
                     true: {
                        childLink: 'before:bg-white hover:bg-brand-blue-alt-300 rounded-lg',
                     }
                  },
                  orientation: {
                     vertical: {
                        root: 'text-brand-blue!',
                        link: 'rounded-sm hover:bg-brand-blue-alt-300/60  hover:ring hover:ring-brand-blue-alt-200 no-underline!',
                        linkLabel: 'text-black',
                        linkLeadingIcon: 'text-black!',
                        linkTrailingIcon: 'text-black!',
                     }
                  }
               },
               compoundVariants: [
                  {
                     disabled: false,
                     variant: 'pill',
                     highlight: true,
                     orientation: 'horizontal',
                     class: {
                        link: 'data-[state=open]:before:bg-brand-blue-alt-A'
                     }
                  },
                  {
                     highlightColor: 'primary',
                     highlight: true,
                     level: true,
                     active: true,
                     class: {
                        link: 'after:bg-brand-blue'
                     }
                  },
               ]
            },
            radioGroup: {
               slots: {
                  fieldset: 'gap-6.5',
                  item: 'gap-2',
               },
               variants: {
                  color: {
                     info: {
                        base: 'focus-visible:outline-none hover:bg-brand-blue-alt-300 focus:outline-offset-2 focus:outline-brand-blue-alt-100',   
                     }
                  }
               }
            },
            select: {
               slots: {
                  content: 'min-w-fit',
                  base: "focus:outline-offset-2 focus:outline-brand-grey-100",
                  item: [ // the items style is an ARRY and teh second elemsnt defaults to transition animattion. just override stuff at idx 0
                     'data-highlighted:not-data-disabled:before:bg-brand-blue-alt-300',
                  ],
               },
               compoundVariants: [
                  {
                     color: 'primary',
                     variant: 'outline',
                     class: 'ring-brand-grey-100 hover:bg-white hover:outline-2', 
                  },
               ]
            },
            selectMenu: {
               slots: {
                  base: "!ring-brand-grey-100  focus:outline-offset-2 focus:outline-brand-grey-100", 
                  item: [
                     'data-highlighted:not-data-disabled:before:bg-brand-blue-alt-300',
                  ],
                 
               },
            },
            table: {
               slots: {
                  separator: 'bg-brand-grey-100',
                  tbody: '[&>tr]:data-[selectable=true]:hover:bg-brand-blue-alt-300/30',
                  td: "text-start whitespace-normal!",
                  th: "text-start whitespace-normal!",
                  tr: "data-[selected=true]:bg-brand-blue-alt-300/60 data-[selected=true]:hover:bg-brand-blue-alt-300/70!"
               }
            },
            tabs: {
               variants: {
                  variant: {
                     link: {
                        trigger: "rounded-none hover:data-[state=inactive]:bg-brand-grey-200 hover:data-[state=inactive]:font-bold data-[state=inactive]:cursor-pointer"
                     }
                  }
               }
            },
            textarea: {
               slots: {
               },
               compoundVariants: [
                  {
                     color: 'primary',
                     variant: [
                        'outline',
                        'subtle'
                     ],
                     class: 'ring-brand-grey-100 focus:outline-offset-2 focus:outline-brand-grey-100'
                  }
               ]
            },
            toast: {
               slots: {
                  progress: 'bottom-1',
                  close: 'rounded-full'
               },
               variants: {
                  color: {
                     primary: {
                        root: 'bg-brand-blue-alt-400',
                        icon: 'text-black',
                        title: 'text-black font-semibold font-size-1.5',
                        description: 'text-black',   
                        close: 'text-black hover:text-black hover:bg-brand-blue-alt-200'
                     },
                     error: {
                        root: 'bg-brand-red-100',
                        icon: 'text-black',
                        title: 'text-black font-semibold font-size-1.5',
                        description: 'text-black',   
                        close: 'text-black hover:text-black hover:bg-brand-red'
                     }
                  }
               }
            },
            tree: {
               slots: {
                  linkLabel: 'truncate w-full'
               },
               compoundVariants: [
                  {
                     selected: false,
                     disabled: false,
                     class: {
                        link: [
                           'hover:text-highlighted hover:before:bg-white',
                           'transition-colors before:transition-colors'
                        ]
                     }
                  }
               ],
               variants: {
                  selected: {
                     true: {
                        link: 'before:bg-white! text-black!'
                     }
                  },
                  size: {
                     md: {
                        listWithChildren: 'ms-15!',
                     },
                  }
               }
            }
         }
      })
   ],
   resolve: {
      alias: {
         '@': fileURLToPath(new URL('./src', import.meta.url))
      },
   },
   server: { // this is used in dev mode only
      port: 8080,
      proxy: {
         '/api': {
            target: process.env.LIBRA_SRV,  //export LIBRA_SRV=http://localhost:8085
            changeOrigin: true
         },
         '/authenticate': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/signout': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/authcheck': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/config': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/healthcheck': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/version': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/public_view': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/stylesheets': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/images': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/sitemap.xml': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
         '/robots.txt': {
            target: process.env.LIBRA_SRV,
            changeOrigin: true
         },
      }
   },
   css: {
      preprocessorOptions: {
          scss: {
              api: "modern-compiler",
              additionalData: `@use "@/assets/theme/colors.scss" as *;`
          },
      }
   },
})
