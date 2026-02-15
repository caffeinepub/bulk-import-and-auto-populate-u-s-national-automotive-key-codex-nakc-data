import Text "mo:core/Text";
import List "mo:core/List";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

  type CarMake = Text;
  type CarModel = Text;
  type YearRange = {
    start : Nat;
    end : Nat;
  };

  type KeyBlankType = {
    #laserCut;
    #transponder;
    #remote;
    #mechanical;
    #smartKey;
  };

  type KeyBrand = {
    #ilco;
    #silca;
    #jma;
    #huf;
  };

  type KeySpecification = {
    blankCode : Text;
    keyType : KeyBlankType;
    brand : KeyBrand;
    transponderId : Text;
    imageGallery : [Storage.ExternalBlob];
    diagramData : InteractiveDiagram;
  };

  type CarEntry = {
    make : CarMake;
    model : CarModel;
    yearRange : YearRange;
    specification : KeySpecification;
  };

  type CutPosition = {
    position : Nat;
    depth : Nat;
  };

  type InteractiveDiagram = {
    frontView : [CutPosition];
    sideView : [CutPosition];
  };

  module CarEntry {
    public func compare(entry1 : CarEntry, entry2 : CarEntry) : Order.Order {
      switch (Text.compare(entry1.make, entry2.make)) {
        case (#equal) { Text.compare(entry1.model, entry2.model) };
        case (order) { order };
      };
    };
  };

  var carEntries : Map.Map<Text, CarEntry> = Map.empty<Text, CarEntry>();

  public shared ({ caller }) func addCarEntry(id : Text, carEntry : CarEntry) : async () {
    carEntries.add(id, carEntry);
  };

  public shared ({ caller }) func updateCarEntry(id : Text, carEntry : CarEntry) : async () {
    if (not carEntries.containsKey(id)) {
      Runtime.trap("Car entry does not exist");
    };
    carEntries.add(id, carEntry);
  };

  public query ({ caller }) func getCarEntry(id : Text) : async CarEntry {
    switch (carEntries.get(id)) {
      case (null) {
        Runtime.trap("Car entry does not exist");
      };
      case (?entry) { entry };
    };
  };

  public query ({ caller }) func searchCars(searchTerm : Text) : async [CarEntry] {
    let results = List.empty<CarEntry>();

    for ((_, entry) in carEntries.entries()) {
      if (entry.make.contains(#text searchTerm) or entry.model.contains(#text searchTerm)) {
        results.add(entry);
      };
    };

    results.toArray();
  };

  public query ({ caller }) func filterByKeyType(keyType : KeyBlankType) : async [CarEntry] {
    carEntries.values().toArray().filter(
      func(entry) {
        entry.specification.keyType == keyType;
      }
    );
  };

  public query ({ caller }) func filterByBrand(brand : KeyBrand) : async [CarEntry] {
    carEntries.values().toArray().filter(
      func(entry) {
        entry.specification.brand == brand;
      }
    );
  };

  public query ({ caller }) func getAllCarEntries() : async [CarEntry] {
    carEntries.values().toArray().sort();
  };

  public query ({ caller }) func getUniqueCarMakes() : async [CarMake] {
    let makesList = List.empty<CarMake>();

    for ((_, entry) in carEntries.entries()) {
      let currentMake = entry.make;
      var isDuplicate = false;

      for (i in makesList.values()) {
        if (i == currentMake) {
          isDuplicate := true;
        };
      };

      if (not isDuplicate) {
        makesList.add(currentMake);
      };
    };

    makesList.toArray().sort();
  };

  public query ({ caller }) func getCarEntriesByMake(make : CarMake) : async [CarEntry] {
    carEntries.values().toArray().filter(
      func(entry) {
        entry.make == make;
      }
    );
  };
};
