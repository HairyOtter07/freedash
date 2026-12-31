import dayjs from "dayjs";
import WidgetCountdown from "~/components/widget/Countdown.vue";
import WidgetTaskList from "~/components/widget/TaskList.vue";

// The keys are saved as each widget's type, so don't rename them
export const WIDGET_MAP = {
  Countdown: {
    name: "Countdown",
    description: "Displays a countdown to an event.",
    component: WidgetCountdown,
    options: {
      targetDate: {
        name: "Target Date",
        type: "Date",
        default: () => dayjs().add(1, "day").format("YYYY-MM-DDTHH:mm"),
      },
      event: { name: "Event", type: "Text" },
    },
    sizes: [[2, 2]],
  },
  TaskList: {
    name: "Task List",
    description: "Displays an editable list of tasks.",
    component: WidgetTaskList,
    options: {
      tasks: {
        name: "Tasks",
        type: "List",
        hidden: true,
        item: {
          type: "Group",
          fields: {
            title: { name: "Task", type: "Text" },
            done: { name: "Done", type: "Checkbox" },
          },
        },
      },
    },
    sizes: [[3, 3]],
  },
};
