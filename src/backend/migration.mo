import Map "mo:core/Map";
import Text "mo:core/Text";
import List "mo:core/List";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";

module {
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

  type OldActor = {
    carEntries : Map.Map<Text, CarEntry>;
  };

  type NewActor = {
    carEntries : Map.Map<Text, CarEntry>;
  };

  public func run(old : OldActor) : NewActor {
    { carEntries = old.carEntries };
  };
};
