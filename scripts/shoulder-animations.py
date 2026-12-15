# 肩18検査のアニメ（関節角度のキーフレーム）を data/shoulder.json に書き込む。
# 角度・目印・向きの名前は SPEC.md 3章と src/anim/kinematics.ts を参照。
# 使い方：python3 scripts/shoulder-animations.py
import json, pathlib

P = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'shoulder.json'

def kf(t, **j):
    return {'t': t, **j}

A = {}

A['neer'] = dict(view='front', duration_ms=4500, keyframes=[
    kf(0, shoulder_scaption=0, shoulder_ir=0, forearm_pron=0),
    kf(0.15, shoulder_ir=70, forearm_pron=60),
    kf(0.62, shoulder_scaption=170),
    kf(0.82, shoulder_scaption=170),
    kf(1, shoulder_scaption=0, shoulder_ir=0, forearm_pron=0)],
    examiner=[{'t': [0, 1], 'type': '固定', 'at': 'scapula'}],
    highlight=[{'t': [0.55, 0.84], 'at': 'subacromial', 'label': '痛み'}],
    captions=[{'t': [0, 0.15], 'text': '肩甲骨を固定し、内旋位（母指を下）'},
              {'t': [0.15, 0.62], 'text': '肩甲骨面で他動的に挙上'},
              {'t': [0.62, 0.84], 'text': '最大挙上：肩前上方の痛みをみる'},
              {'t': [0.84, 1], 'text': '戻す'}])

A['hawkins'] = dict(view='side', duration_ms=4500, keyframes=[
    kf(0, shoulder_flex=0, elbow_flex=0, shoulder_ir=0),
    kf(0.25, shoulder_flex=90, elbow_flex=90, shoulder_ir=0),
    kf(0.4, shoulder_ir=0),
    kf(0.65, shoulder_ir=80),
    kf(0.8, shoulder_ir=80),
    kf(1, shoulder_flex=0, elbow_flex=0, shoulder_ir=0)],
    examiner=[{'t': [0.25, 0.85], 'type': '固定', 'at': 'elbow'},
              {'t': [0.4, 0.7], 'type': '抵抗', 'at': 'wrist', 'dir': 'ir'}],
    highlight=[{'t': [0.6, 0.84], 'at': 'subacromial', 'label': '痛み'}],
    captions=[{'t': [0, 0.25], 'text': '肩90°屈曲・肘90°屈曲'},
              {'t': [0.25, 0.65], 'text': '肘を支え、前腕を押して他動的に内旋'},
              {'t': [0.65, 0.84], 'text': '内旋位で肩前上方〜外側の痛みをみる'},
              {'t': [0.84, 1], 'text': '戻す'}])

A['painful_arc'] = dict(view='front', duration_ms=6000, keyframes=[
    kf(0, shoulder_scaption=0),
    kf(0.47, shoulder_scaption=175),
    kf(0.53, shoulder_scaption=175),
    kf(1, shoulder_scaption=0)],
    highlight=[{'t': [0.15, 0.3], 'at': 'subacromial', 'label': '60〜120°で痛み'},
               {'t': [0.7, 0.85], 'at': 'subacromial', 'label': '60〜120°で痛み'}],
    captions=[{'t': [0, 0.5], 'text': '患者が自分で肩甲骨面に挙上'},
              {'t': [0.5, 1], 'text': '同じ軌道でゆっくり下ろす'}])

A['drop_arm'] = dict(view='front', duration_ms=5000, keyframes=[
    kf(0, shoulder_abd=0),
    kf(0.25, shoulder_abd=95),
    kf(0.35, shoulder_abd=95),
    kf(0.6, shoulder_abd=80),
    kf(0.68, shoulder_abd=5),
    kf(0.9, shoulder_abd=0),
    kf(1, shoulder_abd=0)],
    examiner=[{'t': [0.05, 0.36], 'type': '固定', 'at': 'wrist'}],
    highlight=[{'t': [0.6, 0.72], 'at': 'lateral_shoulder', 'label': '途中で落ちる'}],
    captions=[{'t': [0, 0.36], 'text': '検者が外転90°以上まで挙上'},
              {'t': [0.36, 0.6], 'text': '手を離し、ゆっくり下ろさせる'},
              {'t': [0.6, 1], 'text': '陽性：途中でコントロールできず落ちる'}])

A['empty_can'] = dict(view='front', duration_ms=4500, keyframes=[
    kf(0, shoulder_scaption=0, shoulder_ir=0, forearm_pron=0),
    kf(0.3, shoulder_scaption=90, shoulder_ir=85, forearm_pron=60),
    kf(0.82, shoulder_scaption=90),
    kf(1, shoulder_scaption=0, shoulder_ir=0, forearm_pron=0)],
    examiner=[{'t': [0.35, 0.82], 'type': '抵抗', 'at': 'wrist', 'dir': 'down'}],
    highlight=[{'t': [0.45, 0.82], 'at': 'lateral_shoulder', 'label': '痛み・筋力低下'}],
    captions=[{'t': [0, 0.3], 'text': '肩甲骨面で90°・最大内旋（母指を下）'},
              {'t': [0.3, 0.82], 'text': '前腕遠位に下向きの抵抗、保持させる'},
              {'t': [0.82, 1], 'text': '戻す'}])

A['full_can'] = dict(view='front', duration_ms=4500, keyframes=[
    kf(0, shoulder_scaption=0, shoulder_ir=0, forearm_pron=0),
    kf(0.3, shoulder_scaption=90, shoulder_ir=-45, forearm_pron=-20),
    kf(0.82, shoulder_scaption=90),
    kf(1, shoulder_scaption=0, shoulder_ir=0, forearm_pron=0)],
    examiner=[{'t': [0.35, 0.82], 'type': '抵抗', 'at': 'wrist', 'dir': 'down'}],
    highlight=[{'t': [0.45, 0.82], 'at': 'lateral_shoulder', 'label': '痛み・筋力低下'}],
    captions=[{'t': [0, 0.3], 'text': '肩甲骨面で90°・45°外旋（母指を上）'},
              {'t': [0.3, 0.82], 'text': '前腕遠位に下向きの抵抗'},
              {'t': [0.82, 1], 'text': '戻す'}])

A['erls'] = dict(view='front', posture='sitting', duration_ms=5000, keyframes=[
    kf(0, shoulder_scaption=0, elbow_flex=0, shoulder_ir=0),
    kf(0.18, shoulder_scaption=20, elbow_flex=90, shoulder_ir=0),
    kf(0.45, shoulder_ir=-75),
    kf(0.55, shoulder_ir=-75),
    kf(0.7, shoulder_ir=-40),
    kf(0.88, shoulder_ir=-40),
    kf(1, shoulder_scaption=0, elbow_flex=0, shoulder_ir=0)],
    examiner=[{'t': [0.18, 0.9], 'type': '固定', 'at': 'elbow'},
              {'t': [0.2, 0.55], 'type': '抵抗', 'at': 'wrist', 'dir': 'er'}],
    highlight=[{'t': [0.6, 0.88], 'at': 'wrist', 'label': '内旋方向に戻る（ラグ）'}],
    captions=[{'t': [0, 0.18], 'text': '座位・肘90°・肩甲骨面で約20°挙上'},
              {'t': [0.18, 0.55], 'text': '最大外旋の手前まで他動で外旋'},
              {'t': [0.55, 0.88], 'text': '手首を離して保持させる（肘は支える）'},
              {'t': [0.88, 1], 'text': '戻す'}])

A['lift_off'] = dict(view='side', duration_ms=4500, keyframes=[
    kf(0, shoulder_flex=0, elbow_flex=0, shoulder_ir=0, forearm_pron=0),
    kf(0.3, shoulder_flex=-20, elbow_flex=95, shoulder_ir=88, forearm_pron=80),
    kf(0.42, shoulder_flex=-20),
    kf(0.62, shoulder_flex=-38),
    kf(0.8, shoulder_flex=-38),
    kf(1, shoulder_flex=0, elbow_flex=0, shoulder_ir=0, forearm_pron=0)],
    highlight=[{'t': [0.45, 0.8], 'at': 'anterior_shoulder', 'label': '離せない＝陽性'}],
    captions=[{'t': [0, 0.3], 'text': '手背を腰（中位腰椎）に当てる'},
              {'t': [0.3, 0.8], 'text': '手を腰から後ろへ離させる'},
              {'t': [0.8, 1], 'text': '戻す'}])

A['belly_press'] = dict(view='side', duration_ms=4500, keyframes=[
    kf(0, shoulder_flex=0, elbow_flex=0, shoulder_ir=0, forearm_pron=0),
    kf(0.3, shoulder_flex=15, elbow_flex=95, shoulder_ir=75, forearm_pron=85),
    kf(0.55, shoulder_flex=15),
    kf(0.72, shoulder_flex=-10, shoulder_ir=65),
    kf(0.85, shoulder_flex=-10),
    kf(1, shoulder_flex=0, elbow_flex=0, shoulder_ir=0, forearm_pron=0)],
    highlight=[{'t': [0.6, 0.85], 'at': 'elbow', 'label': '肘が後ろへ下がる＝陽性'}],
    captions=[{'t': [0, 0.3], 'text': '手掌を腹部に当てる'},
              {'t': [0.3, 0.55], 'text': '肘を前に出したまま、腹部を強く押させる'},
              {'t': [0.55, 0.85], 'text': '陽性：肘が後方に下がる・手関節が曲がる'},
              {'t': [0.85, 1], 'text': '戻す'}])

A['bear_hug'] = dict(view='front', duration_ms=4500, keyframes=[
    kf(0, shoulder_flex=0, shoulder_hadd=0, elbow_flex=0, shoulder_ir=0, forearm_pron=0),
    kf(0.3, shoulder_flex=75, shoulder_hadd=55, elbow_flex=125, shoulder_ir=15, forearm_pron=70),
    kf(0.82, shoulder_flex=75),
    kf(1, shoulder_flex=0, shoulder_hadd=0, elbow_flex=0, shoulder_ir=0, forearm_pron=0)],
    examiner=[{'t': [0.35, 0.82], 'type': '牽引', 'at': 'hand', 'dir': 'er'}],
    highlight=[{'t': [0.45, 0.82], 'at': 'anterior_shoulder', 'label': '手が離れる＝陽性'}],
    captions=[{'t': [0, 0.3], 'text': '手掌を反対側の肩に置く（肘は前方）'},
              {'t': [0.3, 0.82], 'text': '検者が外旋方向へ引き離す、保持させる'},
              {'t': [0.82, 1], 'text': '戻す'}])

A['speed'] = dict(view='side', duration_ms=4500, keyframes=[
    kf(0, shoulder_flex=0, forearm_pron=0),
    kf(0.3, shoulder_flex=90, forearm_pron=-85),
    kf(0.82, shoulder_flex=90),
    kf(1, shoulder_flex=0, forearm_pron=0)],
    examiner=[{'t': [0.35, 0.82], 'type': '抵抗', 'at': 'forearm', 'dir': 'down'}],
    highlight=[{'t': [0.45, 0.82], 'at': 'bicipital_groove', 'label': '結節間溝の痛み'}],
    captions=[{'t': [0, 0.3], 'text': '肘伸展・前腕回外（手掌を上）で約90°屈曲'},
              {'t': [0.3, 0.82], 'text': '前腕に下向きの抵抗'},
              {'t': [0.82, 1], 'text': '戻す'}])

A['yergason'] = dict(view='front', duration_ms=4500, keyframes=[
    kf(0, elbow_flex=0, forearm_pron=0),
    kf(0.25, elbow_flex=90, forearm_pron=85),
    kf(0.35, forearm_pron=85),
    kf(0.7, forearm_pron=-40),
    kf(0.82, forearm_pron=-40),
    kf(1, elbow_flex=0, forearm_pron=0)],
    examiner=[{'t': [0.3, 0.82], 'type': '抵抗', 'at': 'wrist', 'dir': 'pronation'}],
    highlight=[{'t': [0.5, 0.82], 'at': 'bicipital_groove', 'label': '結節間溝の痛み'}],
    captions=[{'t': [0, 0.25], 'text': '上腕を体幹につけ、肘90°・前腕回内'},
              {'t': [0.25, 0.82], 'text': '患者が回外し、検者が抵抗する'},
              {'t': [0.82, 1], 'text': '戻す'}])

A['obrien'] = dict(view='side', duration_ms=6500, keyframes=[
    kf(0, shoulder_flex=0, shoulder_hadd=0, shoulder_ir=0, forearm_pron=0),
    kf(0.18, shoulder_flex=90, shoulder_hadd=15, shoulder_ir=40, forearm_pron=85),
    kf(0.45, shoulder_flex=90),
    kf(0.55, shoulder_ir=-30, forearm_pron=-85),
    kf(0.85, shoulder_flex=90),
    kf(1, shoulder_flex=0, shoulder_hadd=0, shoulder_ir=0, forearm_pron=0)],
    examiner=[{'t': [0.2, 0.45], 'type': '抵抗', 'at': 'forearm', 'dir': 'down'},
              {'t': [0.58, 0.85], 'type': '抵抗', 'at': 'forearm', 'dir': 'down'}],
    highlight=[{'t': [0.25, 0.45], 'at': 'glenohumeral', 'label': '内旋位で痛み'}],
    captions=[{'t': [0, 0.18], 'text': '90°屈曲・10〜15°水平内転・母指を下'},
              {'t': [0.18, 0.45], 'text': '前腕に下向きの抵抗（深部か肩鎖関節か）'},
              {'t': [0.45, 0.58], 'text': '手掌を上に向け直す'},
              {'t': [0.58, 0.85], 'text': '同じ抵抗：痛みが軽くなれば陽性'},
              {'t': [0.85, 1], 'text': '戻す'}])

A['crank'] = dict(view='front', duration_ms=5500, keyframes=[
    kf(0, shoulder_scaption=0, elbow_flex=0, shoulder_ir=0),
    kf(0.25, shoulder_scaption=160, elbow_flex=90, shoulder_ir=0),
    kf(0.4, shoulder_ir=40),
    kf(0.55, shoulder_ir=-40),
    kf(0.7, shoulder_ir=40),
    kf(0.82, shoulder_ir=0),
    kf(1, shoulder_scaption=0, elbow_flex=0, shoulder_ir=0)],
    examiner=[{'t': [0.25, 0.82], 'type': '抵抗', 'at': 'elbow', 'dir': 'proximal'}],
    highlight=[{'t': [0.4, 0.75], 'at': 'glenohumeral', 'label': '痛み・クリック'}],
    captions=[{'t': [0, 0.25], 'text': '肩甲骨面で160°挙上・肘屈曲'},
              {'t': [0.25, 0.82], 'text': '上腕骨の長軸方向に圧をかけ、内旋・外旋'},
              {'t': [0.82, 1], 'text': '戻す'}])

A['apprehension'] = dict(view='front', posture='supine', duration_ms=5000, keyframes=[
    kf(0, shoulder_abd=0, elbow_flex=0, shoulder_ir=0),
    kf(0.25, shoulder_abd=90, elbow_flex=90, shoulder_ir=0),
    kf(0.7, shoulder_ir=-90),
    kf(0.85, shoulder_ir=-90),
    kf(1, shoulder_abd=0, elbow_flex=0, shoulder_ir=0)],
    examiner=[{'t': [0.25, 0.85], 'type': '固定', 'at': 'elbow'},
              {'t': [0.3, 0.7], 'type': '抵抗', 'at': 'wrist', 'dir': 'er'}],
    highlight=[{'t': [0.6, 0.86], 'at': 'anterior_shoulder', 'label': '不安感'}],
    captions=[{'t': [0, 0.25], 'text': '背臥位・肩90°外転・肘90°屈曲（天井から見た図）'},
              {'t': [0.25, 0.7], 'text': 'ゆっくり他動的に外旋していく'},
              {'t': [0.7, 0.86], 'text': '脱臼しそうな不安感が出れば陽性'},
              {'t': [0.86, 1], 'text': '戻す'}])

A['relocation'] = dict(view='front', posture='supine', duration_ms=5000, keyframes=[
    kf(0, shoulder_abd=90, elbow_flex=90, shoulder_ir=-75),
    kf(0.2, shoulder_ir=-75),
    kf(0.55, shoulder_ir=-90),
    kf(0.8, shoulder_ir=-90),
    kf(1, shoulder_ir=-75)],
    examiner=[{'t': [0.2, 0.85], 'type': '抵抗', 'at': 'humeral_head', 'dir': 'posterior'},
              {'t': [0, 0.85], 'type': '固定', 'at': 'wrist'}],
    highlight=[{'t': [0, 0.2], 'at': 'anterior_shoulder', 'label': '不安感あり'}],
    captions=[{'t': [0, 0.2], 'text': '不安感が出た肢位を保つ'},
              {'t': [0.2, 0.8], 'text': '骨頭を前から後ろへ押さえる'},
              {'t': [0.8, 1], 'text': '不安感が消える（軽くなる）＝陽性'}])

A['sulcus'] = dict(view='front', posture='sitting', duration_ms=4000, keyframes=[
    kf(0, gh_drop=0),
    kf(0.25, gh_drop=0),
    kf(0.5, gh_drop=2.5),
    kf(0.8, gh_drop=2.5),
    kf(1, gh_drop=0)],
    examiner=[{'t': [0.2, 0.82], 'type': '牽引', 'at': 'elbow', 'dir': 'down'}],
    highlight=[{'t': [0.45, 0.82], 'at': 'sulcus', 'label': '肩峰の下に溝'}],
    captions=[{'t': [0, 0.2], 'text': '上肢を体側に下垂し、力を抜かせる'},
              {'t': [0.2, 0.82], 'text': '肘付近を持って下方へ牽引'},
              {'t': [0.82, 1], 'text': '戻す'}])

A['cross_body'] = dict(view='front', duration_ms=4500, keyframes=[
    kf(0, shoulder_flex=0, shoulder_hadd=0),
    kf(0.3, shoulder_flex=90, shoulder_hadd=0),
    kf(0.62, shoulder_hadd=60),
    kf(0.8, shoulder_hadd=60),
    kf(1, shoulder_flex=0, shoulder_hadd=0)],
    examiner=[{'t': [0.3, 0.8], 'type': '抵抗', 'at': 'elbow', 'dir': 'medial'}],
    highlight=[{'t': [0.55, 0.82], 'at': 'ac_joint', 'label': '肩鎖関節の痛み'}],
    captions=[{'t': [0, 0.3], 'text': '肩を90°屈曲'},
              {'t': [0.3, 0.8], 'text': '他動的に最大まで水平内転'},
              {'t': [0.8, 1], 'text': '戻す'}])

data = json.loads(P.read_text())
ids = {t['id'] for t in data['tests']}
assert set(A) == ids, set(A) ^ ids
for t in data['tests']:
    a = A[t['id']]
    t['animation'] = {'status': '作成済み', **a}
P.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print(f'{len(A)}検査のアニメを書き込みました')
