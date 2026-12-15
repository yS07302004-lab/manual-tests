import ConditionTiles from '../components/Tiles';
import { Screen } from '../ui/kit';

export default function ConditionsPage({ hidden }: { hidden: boolean }) {
  return (
    <Screen title="病態" subtitle="病態を選ぶと、除外向き・確定向きの検査が並びます" hidden={hidden}>
      <ConditionTiles />
    </Screen>
  );
}
