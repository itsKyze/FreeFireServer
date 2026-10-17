package message

import (
	"bytes"
	"encoding/binary"
	"testing"
)

// TestPlayerJoinIdentity checks that PlayerJoin encodes the identity at the head
// of OGJKHJAFNHB (u64 account id | u64 | u32 entity | i32 name-len + name), so
// wiring cosmetics later can't silently corrupt the fields the client keys on.
func TestPlayerJoinIdentity(t *testing.T) {
	pi := PlayerInfo{AccountID: 10000001, EntityID: 1, Name: "itsKyze"}
	b := PlayerJoin(pi, 0)

	if got := binary.LittleEndian.Uint64(b[0:8]); got != pi.AccountID {
		t.Fatalf("account id = %d, want %d", got, pi.AccountID)
	}
	if got := binary.LittleEndian.Uint32(b[16:20]); got != pi.EntityID {
		t.Fatalf("entity id = %d, want %d", got, pi.EntityID)
	}
	nameLen := int(binary.LittleEndian.Uint32(b[20:24]))
	if nameLen != len(pi.Name) || string(b[24:24+nameLen]) != pi.Name {
		t.Fatalf("name = %q (len %d), want %q", b[24:24+nameLen], nameLen, pi.Name)
	}
}

// TestPlayerJoinStableWithoutCosmetics documents the known-good baseline length
// (cosmetics unset ⇒ all-zero PKPAMKEDCDC). If this changes, the join wire
// format changed — make sure the client still accepts it.
func TestPlayerJoinStableWithoutCosmetics(t *testing.T) {
	b := PlayerJoin(PlayerInfo{AccountID: 10000001, EntityID: 1, Name: "itsKyze"}, 0)
	const wantLen = 255 // updated baseline with battle_flag + shows + platform fields
	if len(b) != wantLen {
		t.Fatalf("PlayerJoin len = %d, want %d (baseline changed — reverify with the client)", len(b), wantLen)
	}
}

// TestPlayerJoinSpawnSerialized pins the authoritative spawn transform in
// OGJKHJAFNHB: CCIKDFGDBAM (position, 3×i32 ×1000) immediately followed by
// CCDDHEBKMGD (facing, 3×i16 ×100). If this ever silently degrades (zero
// spawn, wrong scale), every match starts the player at the world origin —
// "starting location missing". Matched as an exact byte sequence so the pin
// is independent of surrounding field drift.
func TestPlayerJoinSpawnSerialized(t *testing.T) {
	pi := PlayerInfo{
		AccountID: 10000001, EntityID: 1, Name: "itsKyze",
		SpawnPos:  Vec3{X: 1.5, Y: 2.5, Z: 3.5},
		SpawnFace: Vec3{X: 0, Y: 0, Z: 1},
	}
	b := PlayerJoin(pi, 0)
	want := []byte{
		0xDC, 0x05, 0x00, 0x00, // 1500 (1.5 ×1000)
		0xC4, 0x09, 0x00, 0x00, // 2500 (2.5 ×1000)
		0xAC, 0x0D, 0x00, 0x00, // 3500 (3.5 ×1000)
		0x00, 0x00, // face X ×100
		0x00, 0x00, // face Y ×100
		0x64, 0x00, // 100 (face Z 1.0 ×100)
	}
	if !bytes.Contains(b, want) {
		t.Fatalf("PlayerJoin does not contain the spawn transform % x", want)
	}
}

// TestPlayerJoinSkillsSerialized pins MCPGFPHMOGM (the equipped-skills list in
// PKPAMKEDCDC): i16 count + u32 ids + trailing banner u32, where the ids are
// the skill-range entries of Slots (< 100000 — empty slots and skin ids are
// filtered out). This is what the in-game HUD reads; a regression here means
// "player skills missing in every match".
func TestPlayerJoinSkillsSerialized(t *testing.T) {
	pi := PlayerInfo{
		AccountID: 10000001, EntityID: 1, Name: "itsKyze",
		Slots: []uint32{406, 0, 203000001, 2006}, // 0 = empty slot; 203000001 = skin, filtered
	}
	b := PlayerJoin(pi, 42)
	want := []byte{
		0x02, 0x00, // count = 2 (only the skill-range ids)
		0x96, 0x01, 0x00, 0x00, // 406
		0xD6, 0x07, 0x00, 0x00, // 2006
	}
	if !bytes.Contains(b, want) {
		t.Fatalf("PlayerJoin does not contain the filtered skills list % x", want)
	}
}

// TestPlayerJoinSkillsFallback pins the default-skill fallback: a player whose
// Slots carry no skill-range id must still spawn with the default set
// (Kelly/Andrew/Antonio/Alok), never with zero skills.
func TestPlayerJoinSkillsFallback(t *testing.T) {
	b := PlayerJoin(PlayerInfo{AccountID: 10000001, EntityID: 1, Name: "itsKyze"}, 0)
	want := []byte{
		0x04, 0x00, // count = 4
		0x96, 0x01, 0x00, 0x00, // 406
		0xCE, 0x00, 0x00, 0x00, // 206
		0x1A, 0x05, 0x00, 0x00, // 1306
		0xD6, 0x07, 0x00, 0x00, // 2006
	}
	if !bytes.Contains(b, want) {
		t.Fatalf("PlayerJoin does not contain the fallback skills list % x", want)
	}
}

func TestU32List(t *testing.T) {
	var w Writer
	w.U32List([]uint32{203000001, 211000000})
	want := []byte{0x02, 0x00} // int16 count = 2
	want = binary.LittleEndian.AppendUint32(want, 203000001)
	want = binary.LittleEndian.AppendUint32(want, 211000000)
	if !bytes.Equal(w.B, want) {
		t.Fatalf("U32List = % x, want % x", w.B, want)
	}
}
