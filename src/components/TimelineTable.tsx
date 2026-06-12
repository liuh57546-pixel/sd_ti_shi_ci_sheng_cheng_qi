import type { TimelineItem } from '../types';

export function TimelineTable({ timeline }: { timeline: TimelineItem[] }) {
  return (
    <div className="overflow-hidden rounded-md border border-line bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-panel text-xs uppercase text-muted">
          <tr>
            <th className="px-3 py-2">时间</th>
            <th className="px-3 py-2">景别</th>
            <th className="px-3 py-2">画面/动作</th>
            <th className="px-3 py-2">英文台词</th>
            <th className="px-3 py-2">镜头/剪辑</th>
            <th className="px-3 py-2">情绪/音效</th>
          </tr>
        </thead>
        <tbody>
          {timeline.map((item) => (
            <tr key={item.time} className="border-t border-line align-top">
              <td className="whitespace-nowrap px-3 py-3 font-semibold text-brand">{item.time}</td>
              <td className="px-3 py-3">{item.shotSize}</td>
              <td className="px-3 py-3">
                <div className="font-medium">{item.visual}</div>
                <div className="mt-1 text-muted">{item.action}</div>
              </td>
              <td className="px-3 py-3">
                <div>{item.dialogue || 'No dialogue'}</div>
                <div className="mt-1 text-xs text-muted">{item.dialogueWordCount} words</div>
              </td>
              <td className="px-3 py-3">
                <div>{item.camera}</div>
                <div className="mt-1 text-muted">{item.editPoint}</div>
              </td>
              <td className="px-3 py-3">
                <div>{item.emotionFunction}</div>
                <div className="mt-1 text-muted">{item.sound}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
