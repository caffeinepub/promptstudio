import Time "mo:core/Time";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";

actor {
  type Prompt = {
    id : Nat;
    text : Text;
    productName : Text;
    createdAt : Time.Time;
  };

  module Prompt {
    public func compareByCreatedAt(p1 : Prompt, p2 : Prompt) : Order.Order {
      Int.compare(p2.createdAt, p1.createdAt);
    };
  };

  let prompts = Map.empty<Nat, Prompt>();
  var nextId = 0;

  public shared ({ caller }) func savePrompt(text : Text, productName : Text) : async Nat {
    let id = nextId;
    nextId += 1;

    let prompt : Prompt = {
      id;
      text;
      productName;
      createdAt = Time.now();
    };

    prompts.add(id, prompt);
    id;
  };

  public query ({ caller }) func listPrompts() : async [Prompt] {
    prompts.values().toArray().sort(Prompt.compareByCreatedAt).sliceToArray(0, 50);
  };

  public shared ({ caller }) func deletePrompt(id : Nat) : async () {
    if (not prompts.containsKey(id)) {
      Runtime.trap("Prompt does not exist");
    };
    prompts.remove(id);
  };
};
